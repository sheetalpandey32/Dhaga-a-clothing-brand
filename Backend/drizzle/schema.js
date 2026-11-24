// created a table
import { pgTable, serial, varchar, pgEnum, timestamp, integer, text, uniqueIndex } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role",[
  "user",
  "admin",
]);
export const providerEnum = pgEnum("provider", ["google"]);
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// OAuth accounts linked to users
export const oauthAccounts = pgTable("oauth_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 255 }).notNull(),
  provider: providerEnum("provider").notNull(), //add the provider based on your requirements like google, facebook, github etc.
  providerAccountId: varchar("provider_account_id", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});




