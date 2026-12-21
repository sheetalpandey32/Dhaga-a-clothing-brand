import { randomUUID } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
import ErrorHandler from '../utils/errorHandler.js';
import db from '../config/db.js';
import { categories, products, productVariants, productImages } from '../drizzle/schema.js';

const GENDERS = ['men', 'women', 'unisex'];
const STATUSES = ['instock', 'outofstock', 'ships_later'];

//form-data sends arrays as json string
const parseList = (value) => {
  if (!value) return [];
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
};

const isHttpUrl = (value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};
const cleanVariants = (list) => {
  const seen = new Set();
  const rows = [];
  for (const item of list) {
    const color = String(item?.color ?? '').trim() || 'Default';
    const size = String(item?.size ?? '').trim() || 'One Size';
    const stock = Number(item?.stock || 0);
    const hasPrice = item?.price !== undefined && item?.price !== null && item?.price !== '';
    const price = hasPrice ? Number(item.price) : null;
    const key = `${color}|${size}`.toLowerCase();

    if (color.length > 50 || size.length > 30 || seen.has(key)) return null;
    if (!Number.isInteger(stock) || stock < 0) return null;
    if (hasPrice && (!Number.isFinite(price) || price < 0)) return null;

    seen.add(key);
    rows.push({ color, size, stock, price: hasPrice ? price.toFixed(2) : null });
  }
  return rows;
};

export const saveProduct = async (req, res, id) => {
  try {
    const {
      name,
      slug,
      description,
      gender,
      price,
      stock,
      categoryName,
      status,
      imageUrls,
      variants,
    } = req.body ?? {};

    if (!name || !slug || price === undefined || !categoryName) {
      return res.status(400).json({
        message: "Required product fields are missing",
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock ?? 0);
    const cleanCategoryName =
      typeof categoryName === "string" ? categoryName.trim() : "";

    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0 ||
      cleanCategoryName === ""
    ) {
      return res.status(400).json({
        message: "Invalid price, stock or category",
      });
    }
    const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.name, cleanCategoryName));

    if(!category){
      return res.status(400).json({
        message: `category "${cleanCategoryName}" doesnot exists`,
      });
    }
     const urlList = parseList(imageUrls);
    if (!urlList || !urlList.every((url) => typeof url === "string" && isHttpUrl(url))) {
      return res.status(400).json({ message: "Image URLs must start with http:// or https://" });
    }
 
    const variantList = parseList(variants);
    const variantRows = variantList && cleanVariants(variantList);
    if (!variantRows) {
      return res.status(400).json({
        message: "Check the variants: each color and size pair must be unique, with a valid stock and price",
      });
    }

      if (gender && !GENDERS.includes(gender)) {
      return res.status(400).json({ message: "Invalid gender" });
    }
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const uploaded = (req.files ?? []).map((file) => `/upload/${file.filename}`);
     
     const images = id ? [...urlList, ...uploaded] : [...uploaded, ...urlList];
    
     const newProduct = await db.transaction(async (tx) => {
       const values = {
          name,
          slug,
          description,
          gender: gender || "unisex",
          price: parsedPrice.toFixed(2),
          stock: variantRows.length
            ? variantRows.reduce((total, row) => total + row.stock, 0)
            : parsedStock,
          categoryName: cleanCategoryName,
          imageUrl: images[0] ?? null,
          status: status ?? "instock",
      };
      const [product] = id
        ? await tx.update(products).set({ ...values, updatedAt: new Date() }).where(eq(products.id, id)).returning()
        : await tx.insert(products).values(values).returning();

      if (!product) return null;

      if (id) await tx.delete(productImages).where(eq(productImages.productId, id));

      if (images.length) {
        await tx.insert(productImages).values(
          images.map((imageUrl, i) => ({ productId: product.id, imageUrl, isPrimary: i === 0 }))
        );
      }

      // keep the id of every color/size that still exists, because orders point to it
      const keyOf = (v) => `${v.color}|${v.size}`.toLowerCase();
      const old = await tx.select().from(productVariants).where(eq(productVariants.productId, product.id));
      const oldByKey = new Map(old.map((v) => [keyOf(v), v]));
      const newKeys = new Set(variantRows.map(keyOf));

      for (const variant of old) {
        if (!newKeys.has(keyOf(variant))) {
          await tx.delete(productVariants).where(eq(productVariants.id, variant.id));
        }
      }
      for (const row of variantRows) {
        const existing = oldByKey.get(keyOf(row));
        if (existing) {
          await tx.update(productVariants).set(row).where(eq(productVariants.id, existing.id));
        } else {
          const sku = `DH-${product.id}-${randomUUID().slice(0, 8)}`;
          await tx.insert(productVariants).values({ ...row, productId: product.id, sku });
        }
      }

      return product;
    });

   if (!newProduct) return res.status(404).json({ message: "Product not found" });

    return res.status(id ? 200 : 201).json({
      message: `Product ${id ? "updated" : "created"} successfully`,
      product: newProduct,
    });
  } catch (error) {
    console.error("Save product error:", error);
    if ((error.cause?.code ?? error.code) === "23505") {
      return res.status(400).json({ message: "That slug is already used by another product" });
    }
    return res.status(500).json({ message: "Failed to save product" });
  }
};
// Get all products
export const getAllProducts = async (req, res) => {
  try {
    // every status is listed; the shop labels sold-out items and ordering them is refused
    const allProducts = await db.select().from(products);

      const variantSizes = await db
      .select({ productId: productVariants.productId, size: productVariants.size })
      .from(productVariants);

    const withSizes = allProducts.map((product) => {
      const sizes = variantSizes.filter((v) => v.productId === product.id).map((v) => v.size);
      return sizes.length ? { ...product, sizes: [...new Set(sizes)] } : product;
     });
    return res.status(200).json({
      success: true,
      products: withSizes,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to fetch products",
    });
  }
};

// Get single product
export const getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id));

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }
     const images = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id))
      .orderBy(productImages.id);

    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id))
      .orderBy(productVariants.id);

    return res.status(200).json({ product: { ...product, images, variants } });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to fetch product",
    });
  }
};

export const createProduct = (req,res) => saveProduct(req,res);

// Update product
export const updateProduct = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  return saveProduct(req, res, id);
};

// Admin list: every status, so hidden products can still be edited
export const getAdminProducts = async (req, res) => {
  try {
    const all = await db.select().from(products).orderBy(products.id);
    return res.status(200).json({ products: all });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch products" });
  }
};

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const [deletedProduct] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product deleted successfully",
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to delete product",
    });
  }
};