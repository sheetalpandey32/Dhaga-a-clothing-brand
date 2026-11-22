// Store user data in PostgreSQL and hash passwords before inserting them.
import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import bcrypt from 'bcryptjs';

export const users = pgTable('users', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: varchar('name', { length: 255 }).notNull(),
	email: varchar('email', { length: 255 }).notNull().unique(),
	passwordHash: varchar('password_hash', { length: 255 }).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export async function createUser(db, { name, email, password }) {
	if (!name || !email || !password) {
		throw new Error('Name, email, and password are required.');
	}

	const passwordHash = await bcrypt.hash(password, 12);
	const [user] = await db
		.insert(users)
		.values({ name, email, passwordHash })
		.returning({
			id: users.id,
			name: users.name,
			email: users.email,
			createdAt: users.createdAt,
		});

	return user;
}

