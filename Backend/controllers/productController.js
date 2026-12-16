import { eq} from 'drizzle-orm';
import ErrorHandler from '../utils/errorHandler.js';
import db from '../config/db.js';
import { categories, products } from '../drizzle/schema.js';

export const createProduct = async (req, res) => {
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
    } = req.body;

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

    const [newProduct] = await db
      .insert(products)
      .values({
        name,
        slug,
        description,
        price: parsedPrice.toFixed(2),
        stock: parsedStock,
        categoryName: cleanCategoryName,
        imageUrl: req.file ? `/upload/${req.file.filename}` : null,
        status: status ?? "instock",
      })
      .returning();

    return res.status(201).json({
      message: "Product created successfully",
      product: newProduct,
    });
  } catch (error) {
    console.error("Create product error:", error);
    return res.status(500).json({ message: "Failed to create product" });
  }
};
// Get all products
export const getAllProducts = async (req, res) => {
  try {
    const allProducts = await db
      .select()
      .from(products)
      .where(eq(products.status, "instock"));

    return res.status(200).json({
      success: true,
      products: allProducts,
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

    return res.status(200).json({ product });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to fetch product",
    });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const [updatedProduct] = await db
      .update(products)
      .set({
        ...req.body,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to update product",
    });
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