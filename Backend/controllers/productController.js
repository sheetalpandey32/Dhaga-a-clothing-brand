import { and, asc, count, desc, eq, ilike } from "drizzle-orm";
import ErrorHandler from "../utils/errorHandler.js";
import db  from "../config/db.js";
import { Product } from "../models/product.js";

const ALLOWED_FIELDS = ["name", "description", "price", "stock", "category"];

const SORT_COLUMNS = {
  name: Product.name,
  price: Product.price,
  stock: Product.stock,
  createdAt: Product.createdAt
};

const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 10;
const escapeLike = (value) => value.replace(/[\\%_]/g, "\\$&");

const pickAllowedFields = (body = {}) =>
  ALLOWED_FIELDS.reduce((acc, field) => {
    if (body[field] !== undefined) acc[field] = body[field];
    return acc;
  }, {});

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErrorHandler("Invalid product ID", 400);
  }
  return id;
};

const validateProductData = (data, { partial = false } = {}) => {
  const errors = [];

  if (!partial || data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("name is required and must be a non-empty string");
    } else if (data.name.trim().length > 255) {
      errors.push("name must be at most 255 characters");
    } else {
      data.name = data.name.trim();
    }
  }

  if (!partial || data.price !== undefined) {
    const price = Number(data.price);
    if (data.price === undefined || data.price === "" || !Number.isFinite(price) || price < 0) {
      errors.push("price is required and must be a number >= 0");
    } else {
      data.price = price;
    }
  }

  if (data.stock !== undefined) {
    const stock = Number(data.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push("stock must be an integer >= 0");
    } else {
      data.stock = stock;
    }
  }

  if (data.description !== undefined) {
    if (typeof data.description !== "string") {
      errors.push("description must be a string");
    } else {
      data.description = data.description.trim();
    }
  }

  if (data.category !== undefined) {
    if (typeof data.category !== "string" || !data.category.trim()) {
      errors.push("category must be a non-empty string");
    } else {
      data.category = data.category.trim();
    }
  }

  if (partial && Object.keys(data).length === 0) {
    errors.push("provide at least one valid field to update");
  }

  if (errors.length) {
    throw new ErrorHandler(errors.join("; "), 400);
  }
  return data;
};

const handleError = (error, next) => {
    const pgError = error?.cause?.code ? error.cause :error ;
     const messages = {
    "23505": "A product with this value already exists",
    "23502": "A required field is missing",
    "23514": "A value violates a database rule",
    "22001": "A value is too long",
    "22003": "A number is out of range",
    "22P02": "A value has an invalid format",
  };
    if (pgError?.code && messages[pgError.code]) {
    return next(new ErrorHandler(messages[pgError.code], 400));
  }
  return next(error);
};

export const restrictTo =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) {
      return next(new ErrorHandler("Authentication required", 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ErrorHandler("You do not have permission to do this", 403));
    }
    next();
  };

export const getAllProducts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || DEFAULT_PAGE_SIZE, 1),
      MAX_PAGE_SIZE
    );
    const offset = (page - 1) * limit;
    const conditions = [];
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      conditions.push(
        ilike(Product.name, `%${escapeLike(req.query.search.trim())}%`)
      );
    }
    if (typeof req.query.category === "string" && req.query.category.trim()) {
      conditions.push(eq(Product.category, req.query.category.trim()));
    }

     const where = conditions.length ? and(...conditions) : undefined;
 
 const sortColumn = SORT_COLUMNS[req.query.sortBy] ?? Product.createdAt;
    const direction = String(req.query.order).toLowerCase() === "asc" ? asc : desc;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(Product)
        .where(where)
        .orderBy(direction(sortColumn), asc(Product.id)) // id = stable tiebreaker
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(Product).where(where),
    ]);

    res.json({
      data: rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    handleError(error, next);
  }
};
export const getProductById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const [product] = await db
      .select()
      .from(Product)
      .where(eq(Product.id, id))
      .limit(1);

    if (!product) return next(new ErrorHandler("Product not found", 404));
    res.json(product);
  } catch (error) {
    handleError(error, next);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const data = validateProductData(pickAllowedFields(req.body));
    const [product] = await db.insert(Product).values(data).returning();
    res.status(201).json(product);
  } catch (error) {
    handleError(error, next);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const data = validateProductData(pickAllowedFields(req.body), { partial: true });

    const [product] = await db
      .update(Product)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(Product.id, id))
      .returning();

    if (!product) return next(new ErrorHandler("Product not found", 404));
    res.json(product);
  } catch (error) {
    handleError(error, next);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const [deleted] = await db
      .delete(Product)
      .where(eq(Product.id, id))
      .returning({ id: Product.id });

    if (!deleted) return next(new ErrorHandler("Product not found", 404));
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    handleError(error, next);
  }
};

