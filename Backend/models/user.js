import { and, desc, eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import db from '../config/db.js';
import { oauthAccounts, users } from '../drizzle/schema.js';

const BCRYPT_ROUNDS = 12;
// Real hash used when the email doesn't exist, so login timing doesn't reveal registered emails.
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), BCRYPT_ROUNDS);

// Columns that are safe to send to the client (never the password hash).
const publicColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
  createdAt: users.createdAt,
};

const normalizeEmail = (email) => String(email).toLowerCase().trim();

export const User = {
  async create({ name, email, password }, tx = db) {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const [user] = await tx
      .insert(users)
      .values({ name: name.trim(), email: normalizeEmail(email), passwordHash })
      .returning(publicColumns);
    return user;
  },

  /** Every account, newest first, without password hashes. */
  async findAll() {
    return db.select(publicColumns).from(users).orderBy(desc(users.id));
  },

  /** Full row, including passwordHash. Internal use only. */
  async findByEmail(email, tx = db) {
    const [user] = await tx.select().from(users).where(eq(users.email, normalizeEmail(email))).limit(1);
    return user ?? null;
  },

  async findById(id) {
    const [user] = await db.select(publicColumns).from(users).where(eq(users.id, id)).limit(1);
    return user ?? null;
  },

  async verifyLogin(email, password) {
    const user = await this.findByEmail(email);
    // Compare even when the user is missing so response time doesn't reveal which emails exist.
    const isValid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !isValid) return null;

    const { passwordHash: _omit, ...safeUser } = user;
    return safeUser;
  },

  async getProviders(userId) {
    const rows = await db
      .select({ provider: oauthAccounts.provider })
      .from(oauthAccounts)
      .where(eq(oauthAccounts.userId, userId));
    return rows.map((r) => r.provider);
  },

  /**
   * Finds the user for a Google profile, linking by verified email or creating a new account.
   * Runs in one transaction so concurrent callbacks can't create duplicates.
   */
  async findOrCreateFromGoogle({ sub, email, name }) {
    return db.transaction(async (tx) => {
      const [linked] = await tx
        .select(publicColumns)
        .from(oauthAccounts)
        .innerJoin(users, eq(users.id, oauthAccounts.userId))
        .where(and(eq(oauthAccounts.provider, 'google'), eq(oauthAccounts.providerAccountId, sub)))
        .limit(1);
      if (linked) return linked;

      let user = await this.findByEmail(email, tx);
      if (user) {
        const { passwordHash: _omit, ...safeUser } = user;
        // Signup does not verify emails, so someone else may have set this password.
        // Google proves ownership: replace it. Admins are created by the operator, so keep theirs.
        const [linkedBefore] = await tx.select().from(oauthAccounts).where(eq(oauthAccounts.userId, user.id)).limit(1);
        if (!linkedBefore && user.role !== 'admin') {
          const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), BCRYPT_ROUNDS);
          await tx.update(users).set({ passwordHash }).where(eq(users.id, user.id));
        }
        user = safeUser;
      } else {
        // Google-only accounts get an unguessable random password they never see.
        user = await this.create(
          { name: name || email.split('@')[0], email, password: randomBytes(32).toString('hex') },
          tx
        );
      }

      await tx
        .insert(oauthAccounts)
        .values({ userId: user.id, type: 'oauth', provider: 'google', providerAccountId: sub })
        .onConflictDoNothing();

      return user;
    });
  },
};