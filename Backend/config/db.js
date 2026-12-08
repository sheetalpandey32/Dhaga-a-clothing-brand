import { drizzle } from 'drizzle-orm/node-postgres';
import env from './env.js';

// One shared connection pool for the whole app.
const db = drizzle({
  connection: {
    connectionString: env.databaseUrl,
    max: Number(process.env.DB_POOL_MAX) || 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  },
});

export default db;
