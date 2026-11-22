
import { eq } from "drizzle-orm";
import db from "../config/db.js";
import { users } from "../drizzle/schema.js";
import bcrypt from "bcryptjs";

export const UserModel = {
  async create({ name, email, password, confirmPassword }) {

    // Check password confirmation
    if (password !== confirmPassword) {
      throw new Error("Password and confirm password do not match");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert user into PostgreSQL
    const [user] = await db
      .insert(users)
      .values({
        name,
        email: email.toLowerCase().trim(),
        passwordHash,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });

    return user;
  },

  async findByEmail(email) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()));

    return user ?? null;
  },

  async verifyLogin(email, password) {
    const user = await this.findByEmail(email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isValid) {
      throw new Error("Invalid email or password");
    }

    const { passwordHash, ...safeUser } = user;

    return safeUser;
  },
};
