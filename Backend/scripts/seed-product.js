// Bulk insert or update products from seed/products.json.

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import pg from 'pg';

const products = JSON.parse(fs.readFileSync('seed/products.json', 'utf8'));
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });


const saveImage = (file) => {
  if (!file) return null;
  const source = path.join('seed/images', file);
  if (!fs.existsSync(source)) throw new Error(`Image not found: ${source}`);
  fs.mkdirSync('upload', { recursive: true });
  const name = path.basename(file).replace(/\s+/g, '-');
  fs.copyFileSync(source, path.join('upload', name));
  return `/upload/${encodeURIComponent(name)}`;
};

try {
  await client.connect();
  await client.query('BEGIN'); // all rows succeed, or none do

  for (const p of products) {
    try {
      if (!p.name || !p.slug || p.price === undefined || !p.category) {
        throw new Error('name, slug, price and category are required');
      }
      await client.query(
        'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
        [p.category],
      );
      await client.query(
        `INSERT INTO products
           (name, slug, description, gender, price, stock, image_url, category_name, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           gender = EXCLUDED.gender,
           price = EXCLUDED.price,
           stock = EXCLUDED.stock,
           image_url = COALESCE(EXCLUDED.image_url, products.image_url),
           category_name = EXCLUDED.category_name,
           status = EXCLUDED.status,
           updated_at = now()`,
        [p.name, p.slug, p.description ?? null, p.gender ?? 'unisex', p.price,
          p.stock ?? 0, saveImage(p.image), p.category, p.status ?? 'instock'],
      );
    } catch (error) {
      throw new Error(`Product "${p.slug ?? p.name}": ${error.message}`);
    }
  }

  await client.query('COMMIT');
  console.log(`Saved ${products.length} products.`);
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Seeding failed, nothing was saved.', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}