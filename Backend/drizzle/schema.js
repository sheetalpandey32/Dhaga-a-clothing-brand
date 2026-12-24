
import { pgTable, serial, varchar, pgEnum, timestamp, integer, text, numeric, boolean, primaryKey,uniqueIndex } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "user",
  "admin",
]);

export const productStatusEnum = pgEnum("product_status", [
  "instock",
  "outofstock",
  "ships_later",
]);

export const genderEnum = pgEnum("gender", [
  "men",
  "women",
  "unisex",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);

export const providerEnum = pgEnum("provider", [
  "google",
]);

// USERS TABLE

export const users = pgTable("users", {
  id: serial("id").primaryKey(),

  name: varchar("name", { length: 100 }).notNull(),

  email: varchar("email", { length: 255 }).notNull().unique(),

  passwordHash: varchar("password_hash", { length: 255 }).notNull(),

  role: userRoleEnum("user_role").notNull().default("user"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// OAUTH ACCOUNTS TABLE

export const oauthAccounts = pgTable("oauth_accounts", {
  id: serial("id").primaryKey(),

  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  type: varchar("type", { length: 255 }).notNull(),

  provider: providerEnum("provider").notNull(),

  providerAccountId: varchar("provider_account_id", {
    length: 255,
  }).notNull().unique(),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});

// CATEGORIES TABLE

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),

  name: varchar("name", { length: 255 })
    .notNull()
    .unique(),

  description: text("description"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

// PRODUCTS TABLE

export const products = pgTable("products", {
  id: serial("id").primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),

  slug: varchar("slug", { length: 255 })
    .notNull()
    .unique(),

  description: text("description"),
  gender: genderEnum("gender")
  .notNull()
  .default("unisex"),

  price: numeric("price", {
    precision: 10,
    scale: 2,
  }).notNull(),

  stock: integer("stock")
    .notNull()
    .default(0),

  imageUrl: text("image_url"),

  categoryName: varchar("category_name", { length: 255 })
    .notNull()
    .references(() => categories.name, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),

  status: productStatusEnum("status")
    .notNull()
    .default("ships_later"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

// PRODUCT IMAGES TABLE

export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),

  productId: integer("product_id")
    .notNull()
    .references(() => products.id, {
      onDelete: "cascade",
    }),

  imageUrl: text("image_url").notNull(),

  isPrimary: boolean("is_primary")
    .notNull()
    .default(false),

});

// PRODUCT VARIANTS TABLE

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),

    productId: integer("product_id")
      .notNull()
      .references(() => products.id, {
        onDelete: "cascade",
      }),

    size: varchar("size", { length: 30 })
      .notNull()
      .default("One Size"),

    color: varchar("color", { length: 50 })
      .notNull()
      .default("Default"),

    sku: varchar("sku", { length: 100 })
      .notNull()
      .unique(),

    stock: integer("stock")
      .notNull()
      .default(0),

   price: numeric("price", {
      precision: 10,
      scale: 2,
    }),
  },
  (table) => [
    uniqueIndex("product_size_color_unique")
      .on(table.productId, table.size, table.color),
  ]
);

// COLLECTIONS TABLE

export const collections = pgTable("collections", {
  id: serial("id").primaryKey(),

  name: varchar("name", { length: 150 })
    .notNull(),

  slug: varchar("slug", { length: 180 })
    .notNull()
    .unique(),

  description: text("description"),

  imageUrl: text("image_url"),

  isActive: boolean("is_active")
    .notNull()
    .default(true),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

// PRODUCT COLLECTIONS (JUNCTION TABLE)

export const productCollections = pgTable(
  "product_collections",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, {
        onDelete: "cascade",
      }),

    collectionId: integer("collection_id")
      .notNull()
      .references(() => collections.id, {
        onDelete: "cascade",
      }),
  },
  (table) => [
    primaryKey({
      columns: [
        table.productId,
        table.collectionId,
      ],
    }),
  ]
);
 
// orders table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),

  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),

  status: orderStatusEnum("status").notNull().default("pending"),

  total: numeric("total", { precision: 10, scale: 2 }).notNull(),

  paymentMethod: varchar("payment_method", { length: 20 }).notNull().default("cod"),

  shippingName: varchar("shipping_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  address: text("address").notNull(),
  note: text("note"),
  deliveryArea: varchar("delivery_area", { length: 20}).notNull().default("inside_valley"),
  deliveryCharge: numeric("delivery_charge", { precision: 10, scale: 2}).notNull().default("0"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ORDER ITEMS (name, price and image are copied so old orders never change)
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),

  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),

  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  variantId: integer("variant_id").references(() => productVariants.id, { onDelete: "set null" }),

  name: varchar("name", { length: 255 }).notNull(),
  color: varchar("color", { length: 50 }),
  size: varchar("size", { length: 30 }),
  imageUrl: text("image_url"),

  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),

  // true when this item took stock, so cancelling gives it back
  restock: boolean("restock").notNull().default(false),
});
