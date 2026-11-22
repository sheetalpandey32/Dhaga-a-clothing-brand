// created a table
import { pgTable, serial, varchar, timestamp,pgEnum, } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role",[
  "user",
  "admin",
]);
export const users = pgTable("usersTable", {
  id: serial("id").primaryKey(),
  name: varchar("name",{length: 100}).notNull(),
  email: varchar("email",{ length: 255}).notNull().unique(),
  passwordHash: varchar("password_hash",{length:255}).notNull(),
  role:userRoleEnum("role").default("user").notNull(), 
  createdAt: timestamp("created_at").defaultNow().notNull(),
});


