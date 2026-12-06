import 'dotenv/config';
import pg from 'pg';

const url = process.env.DATABASE_URL;
console.log('DATABASE_URL =', url ? url.replace(/:[^:@/]+@/, ':****@') : 'NOT SET');

const client = new pg.Client({ connectionString: url });
try {
  await client.connect();
  const { rows } = await client.query('select now()');
  console.log('Connected ✅', rows[0]);
} catch (e) {
  console.error('Failed ❌', e.code, e.message);
} finally {
  await client.end().catch(() => {});
}