// created a table
import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("usersTable", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
