import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import db from '../config/db.js';
import { orderItems, orders, productVariants, products, users } from '../drizzle/schema.js';

const orderStatus = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};
const MAX_LINES = 30;
const MAX_QTY = 20;
// change your rates here (Rs.)
const DELIVERY_RATES = { inside_valley: 100, outside_valley: 200 };

export const getDeliveryRates = (_req, res) => res.json({ rates: DELIVERY_RATES });


class OrderError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

const fail = (res, error, fallback) => {
  if (error instanceof OrderError) return res.status(error.statusCode).json({ message: error.message });
  console.error(fallback, error);
  return res.status(500).json({ message: fallback });
};

const text = (value, max) => String(value ?? '').trim().slice(0, max);

const attachItems = async (orderRows) => {
  if (!orderRows.length) return [];
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderRows.map((o) => o.id)))
    .orderBy(orderItems.id);
  return orderRows.map((order) => ({ ...order, items: items.filter((i) => i.orderId === order.id) }));
};

// give stock back for a cancelled order
const restoreStock = async (tx, orderId) => {
  const items = await tx
    .select()
    .from(orderItems)
    .where(and(eq(orderItems.orderId, orderId), eq(orderItems.restock, true)));

  for (const item of items) {
    // the size that was ordered has since been removed: there is no stock to give back
    if (item.size && !item.variantId) continue;
    if (item.variantId) {
      await tx
        .update(productVariants)
        .set({ stock: sql`${productVariants.stock} + ${item.quantity}` })
        .where(eq(productVariants.id, item.variantId));
    }
    if (item.productId) {
      await tx
        .update(products)
        .set({ stock: sql`${products.stock} + ${item.quantity}` })
        .where(eq(products.id, item.productId));
    }
  }
};

// Customer: place an order. Prices and stock always come from the database, never from the browser.
export const createOrder = async (req, res) => {
  try {
    const { items, shippingName, phone, address, note, deliveryArea } = req.body ?? {};

    const name = text(shippingName, 100);
    const cleanPhone = text(phone, 20);
    const cleanAddress = text(address, 500);

    if (!name || !cleanAddress ) {
      return res.status(400).json({ message: 'Name and address are required' });
    }
    if (!/^[0-9+\-\s]{7,20}$/.test(cleanPhone)) {
      return res.status(400).json({ message: 'Enter a valid phone number' });
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    if (!Object.hasOwn(DELIVERY_RATES, deliveryArea)) {
      return res.status(400).json({ message: 'Choose a delivery area' });
    }
    // the charge comes from the server, never from the browser
    const deliveryCharge = DELIVERY_RATES[deliveryArea];

    // merge repeated lines for the same product and variant
    const lines = new Map();
    for (const item of items) {
      const productId = Number(item?.productId);
      const variantId = item?.variantId ? Number(item.variantId) : null;
      const quantity = Number(item?.quantity);
      if (!Number.isInteger(productId) || productId <= 0) throw new OrderError('Invalid product in cart');
      if (variantId !== null && (!Number.isInteger(variantId) || variantId <= 0)) throw new OrderError('Invalid variant in cart');
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) {
        throw new OrderError(`Quantity must be between 1 and ${MAX_QTY}`);
      }
      const key = `${productId}-${variantId ?? 0}`;
      const line = lines.get(key);
      if (line) line.quantity += quantity;
      else lines.set(key, { productId, variantId, quantity });
    }

    const order = await db.transaction(async (tx) => {
      const rows = [];
      let total = 0;

      for (const line of lines.values()) {
        const [product] = await tx.select().from(products).where(eq(products.id, line.productId));
        if (!product) throw new OrderError('A product in your cart no longer exists');
        if (product.status === 'outofstock') throw new OrderError(`${product.name} is out of stock`);

        const variants = await tx.select().from(productVariants).where(eq(productVariants.productId, product.id));
        let variant = null;
        if (variants.length) {
          variant = variants.find((v) => v.id === line.variantId);
          if (!variant) throw new OrderError(`Please choose a size for ${product.name}`);
        } else if (line.variantId) {
          throw new OrderError(`${product.name} has no such option`);
        }

        const unitPrice = Number(variant?.price ?? product.price);
        const tracksStock = product.status === 'instock';

        if (tracksStock) {
          if (variant) {
            const [ok] = await tx
              .update(productVariants)
              .set({ stock: sql`${productVariants.stock} - ${line.quantity}` })
              .where(and(eq(productVariants.id, variant.id), sql`${productVariants.stock} >= ${line.quantity}`))
              .returning({ id: productVariants.id });
            if (!ok) throw new OrderError(`Not enough stock for ${product.name} (${variant.color}, ${variant.size})`);
          }
          const [ok] = await tx
            .update(products)
            .set({ stock: sql`${products.stock} - ${line.quantity}` })
            .where(and(eq(products.id, product.id), sql`${products.stock} >= ${line.quantity}`))
            .returning({ id: products.id });
          if (!ok) throw new OrderError(`Not enough stock for ${product.name}`);
        }

        total += unitPrice * line.quantity;
        rows.push({
          productId: product.id,
          variantId: variant?.id ?? null,
          name: product.name,
          color: variant?.color ?? null,
          size: variant?.size ?? null,
          imageUrl: product.imageUrl,
          unitPrice: unitPrice.toFixed(2),
          quantity: line.quantity,
          restock: tracksStock,
        });
      }

      const [created] = await tx
        .insert(orders)
        .values({
          userId: req.user.id,
          total: (total + deliveryCharge).toFixed(2),
          deliveryArea,
          deliveryCharge: deliveryCharge.toFixed(2),
          shippingName: name,
          phone: cleanPhone,
          address: cleanAddress,
          note: text(note, 500) || null,
        })
        .returning();

      await tx.insert(orderItems).values(rows.map((row) => ({ ...row, orderId: created.id })));
      return created;
    });

    return res.status(201).json({ message: 'Order placed successfully', order });
  } catch (error) {
    return fail(res, error, 'Failed to place order');
  }
};

// Customer: own orders
export const getMyOrders = async (req, res) => {
  try {
    const rows = await db.select().from(orders).where(eq(orders.userId, req.user.id)).orderBy(desc(orders.id));
    return res.status(200).json({ orders: await attachItems(rows) });
  } catch (error) {
    return fail(res, error, 'Failed to fetch orders');
  }
};

// Customer: cancel own order, only before it is confirmed
export const cancelMyOrder = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'Invalid order ID' });

    await db.transaction(async (tx) => {
      const own = and(eq(orders.id, id), eq(orders.userId, req.user.id));
      // claim the order in one statement, so only one request can ever restock it
      const [claimed] = await tx
        .update(orders)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(and(own, eq(orders.status, 'pending')))
        .returning({ id: orders.id });
      if (!claimed) {
        const [order] = await tx.select().from(orders).where(own);
        if (!order) throw new OrderError('Order not found', 404);
        throw new OrderError('Only orders that are still pending can be cancelled');
      }
      await restoreStock(tx, id);
    });

    return res.status(200).json({ message: 'Order cancelled' });
  } catch (error) {
    return fail(res, error, 'Failed to cancel order');
  }
};

// Admin: every order, optionally filtered by ?status=
export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    if (status && !orderStatus.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const rows = await db
      .select({ order: orders, customerName: users.name, customerEmail: users.email })
      .from(orders)
      .leftJoin(users, eq(users.id, orders.userId))
      .where(status ? eq(orders.status, status) : undefined)
      .orderBy(desc(orders.id));

    const withItems = await attachItems(rows.map((r) => r.order));
    return res.status(200).json({
      orders: withItems.map((order, i) => ({
        ...order,
        customerName: rows[i].customerName,
        customerEmail: rows[i].customerEmail,
      })),
    });
  } catch (error) {
    return fail(res, error, 'Failed to fetch orders');
  }
};

// Admin: move an order along (pending -> confirmed -> shipped -> delivered, or cancelled)
export const updateOrderStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'Invalid order ID' });
    if (!orderStatus.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const updated = await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for('update');
      if (!order) throw new OrderError('Order not found', 404);
      if (order.status === status) return order;
      if (!NEXT_STATUS[order.status].includes(status)) {
        throw new OrderError(`An order that is ${order.status} cannot be changed to ${status}`);
      }

      if (status === 'cancelled') await restoreStock(tx, id);
      const [row] = await tx.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
      return row;
    });

    return res.status(200).json({ message: 'Order updated', order: updated });
  } catch (error) {
    return fail(res, error, 'Failed to update order');
  }
};