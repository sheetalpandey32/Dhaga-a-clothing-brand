// One-off repair for a database that is out of sync with drizzle/schema.js.
// Safe to run more than once. Run from the Backend folder: node scripts/fix-db.js
import 'dotenv/config';
import pg from 'pg';

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

const sql = `
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gender') THEN
    CREATE TYPE gender AS ENUM ('men', 'women', 'unisex');
  END IF;
END $$;

ALTER TYPE gender ADD VALUE IF NOT EXISTS 'unisex';
`;

const sql2 = `
ALTER TABLE products ADD COLUMN IF NOT EXISTS gender gender NOT NULL DEFAULT 'unisex';
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_name varchar(255);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = current_schema()
               AND table_name = 'products' AND column_name = 'category_id') THEN
    UPDATE products p SET category_name = c.name
      FROM categories c WHERE c.id = p.category_id AND p.category_name IS NULL;
    ALTER TABLE products DROP COLUMN category_id;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_category_name_fkey') THEN
    ALTER TABLE products ADD CONSTRAINT products_category_name_fkey
      FOREIGN KEY (category_name) REFERENCES categories(name) ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE products ALTER COLUMN category_name SET NOT NULL;
`;

try {
  await client.connect();
  await client.query(sql); // new enum values must be committed before use
  await client.query(sql2);
  console.log('Database fixed.');
} catch (error) {
  console.error('Fix failed:', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
