import { eq } from "drizzle-orm";
import db from "../config/db.js";
import { categories } from "../drizzle/schema.js";

export const getCategories = async (req, res, next) => {
	try {
		const result = await db.select().from(categories);
		res.status(200).json(result);
	} catch (error) {
		next(error);
	}
};

export const getCategoryById = async (req, res, next) => {
	try {
		const [category] = await db
			.select()
			.from(categories)
			.where(eq(categories.id, req.params.id));

		if (!category) {
			return res.status(404).json({ message: "Category not found" });
		}

		return res.status(200).json(category);
	} catch (error) {
		return next(error);
	}
};

export const createCategory = async (req, res, next) => {
	try {
		const { name, description } = req.body ?? {};

		if (typeof name !== "string" || !name.trim()) {
			return res.status(400).json({ message: "A category name is required" });
		}

		const [category] = await db
			.insert(categories)
			.values({ name: name.trim(), description: description ?? null })
			.returning();

		return res.status(201).json(category);
	} catch (error) {
		return next(error);
	}
};

export const updateCategory = async (req, res, next) => {
	try {
		const { name, description } = req.body ?? {};
		const updates = {};

		if (name !== undefined) {
			if (typeof name !== "string" || !name.trim()) {
				return res.status(400).json({ message: "Category name cannot be empty" });
			}
			updates.name = name.trim();
		}

		if (description !== undefined) {
			updates.description = description;
		}

		if (Object.keys(updates).length === 0) {
			return res.status(400).json({ message: "No category fields provided" });
		}

		const [category] = await db
			.update(categories)
			.set(updates)
			.where(eq(categories.id, req.params.id))
			.returning();

		if (!category) {
			return res.status(404).json({ message: "Category not found" });
		}

		return res.status(200).json(category);
	} catch (error) {
		return next(error);
	}
};

export const deleteCategory = async (req, res, next) => {
	try {
		const [category] = await db
			.delete(categories)
			.where(eq(categories.id, req.params.id))
			.returning();

		if (!category) {
			return res.status(404).json({ message: "Category not found" });
		}

		return res.status(200).json({ message: "Category deleted successfully", category });
	} catch (error) {
		return next(error);
	}
};
