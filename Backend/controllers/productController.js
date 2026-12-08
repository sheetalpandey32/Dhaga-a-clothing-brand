import { and, asc, count, desc, eq, ilike } from 'drizzle-orm';
import ErrorHandler from '../utils/errorHandler.js';
import db from '../config/db.js';
import { products } from '../drizzle/schema.js';

const ALLOWED_FIELDS = ['name', 'description', 'price', 'stock', 'imageUrl'];

const SORT_COLUMNS = {
  name: products.name,
  price: products.price,
  stock: products.stock,
  createdAt: products.createdAt,
};

const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 12;
const escapeLike = (value) => value.replace(/[\\%_]/g, '\\$&');

const pickAllowedFields = (body = {}) =>
  ALLOWED_FIELDS.reduce((acc, field) => {
    if (body[field] !== undefined) acc[field] = body[field];
    return acc;
  }, {});

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new ErrorHandler('Invalid product ID', 400);
  return id;
};

const validateProductData = (data, { partial = false } = {}) => {
  const errors = [];

  if (!partial || data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      errors.push('name is required and must be a non-empty string');
    } else if (data.name.trim().length > 255) {
      errors.push('name must be at most 255 characters');
    } else {
      data.name = data.name.trim();
    }
  }

  if (!partial || data.price !== undefined) {
    const price = Number(data.price);
    if (data.price === undefined || data.price === '' || !Number.isFinite(price) || price < 0) {
      errors.push('price is required and must be a number >= 0');
    } else {
      data.price = price.toFixed(2); // numeric(10,2) column
    }
  }

  if (data.stock !== undefined) {
    const stock = Number(data.stock);
    if (!Number.isInteger(stock) || stock < 0) errors.push('stock must be an integer >= 0');
    else data.stock = stock;
  }

  for (const field of ['description', 'imageUrl']) {
    if (data[field] !== undefined && data[field] !== null) {
      if (typeof data[field] !== 'string') errors.push(`${field} must be a string`);
      else data[field] = data[field].trim();
    }
  }

  if (partial && Object.keys(data).length === 0) {
    errors.push('provide at least one valid field to update');
  }

  if (errors.length) throw new ErrorHandler(errors.join('; '), 400);
  return data;
};

export const getAllProducts = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    conditions.push(ilike(products.name, `%${escapeLike(req.query.search.trim())}%`));
  }
  const where = conditions.length ? and(...conditions) : undefined;

  const sortColumn = SORT_COLUMNS[req.query.sortBy] ?? products.createdAt;
  const direction = String(req.query.order).toLowerCase() === 'asc' ? asc : desc;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(products)
      .where(where)
      .orderBy(direction(sortColumn), asc(products.id)) // id = stable tiebreaker
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(products).where(where),
  ]);

  res.json({
    success: true,
    data: rows,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
};

export const getProductById = async (req, res, next) => {
  const id = parseId(req.params.id);
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product) return next(new ErrorHandler('Product not found', 404));
  res.json({ success: true, data: product });
};

export const createProduct = async (req, res) => {
  const data = validateProductData(pickAllowedFields(req.body));
  const [product] = await db.insert(products).values(data).returning();
  res.status(201).json({ success: true, data: product });
};

export const updateProduct = async (req, res, next) => {
  const id = parseId(req.params.id);
  const data = validateProductData(pickAllowedFields(req.body), { partial: true });
  const [product] = await db
    .update(products)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning();
  if (!product) return next(new ErrorHandler('Product not found', 404));
  res.json({ success: true, data: product });
};

export const deleteProduct = async (req, res, next) => {
  const id = parseId(req.params.id);
  const [deleted] = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
  if (!deleted) return next(new ErrorHandler('Product not found', 404));
  res.json({ success: true, message: 'Product deleted successfully' });
};
