
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import db from "../config/db.js";
import {  users } from '../drizzle/schema.js';

async function createAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Admin credentials are missing.");
    }

    // Check if admin already exists
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("Admin account already exists.");
        return;
      }

      throw new Error(
        "This email already belongs to a non-admin account. Use another email or promote the account intentionally."
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert admin into PostgreSQL
    const [admin] = await db
      .insert(users)
      .values({
        name: "Store Admin",
        email,
        passwordHash,
        role: "admin",
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    console.log("Admin account created successfully!");
    console.log(admin);

  } catch (error) {
    console.error("Error creating admin:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

createAdmin();
