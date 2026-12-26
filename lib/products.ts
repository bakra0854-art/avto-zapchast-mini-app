import type { PoolClient } from 'pg'
import { ApiError, UUID, int, optInt, str } from './http'
import { q } from './db'
import { CATEGORIES, type Product, type Settings } from './types'

export const PRODUCT_COLS = `p.id, p.category, p.name_uz, p.name_ru, p.name_ky, p.desc_uz, p.desc_ru, p.desc_ky, p.maker, p.sku,
  p.price::float8 AS price, p.in_stock, p.universal, p.images, p.is_sample,
  COALESCE((SELECT json_agg(json_build_object('model_id', f.model_id, 'year_from', f.year_from, 'year_to', f.year_to))
    FROM product_cars f WHERE f.product_id = p.id), '[]') AS fits`

const DEFAULTS: Settings = {
  shop_name: 'Авто Запчаст', phone: '', telegram: '', city: '', hours: '',
  card_number: '', card_holder: '', delivery_price: null,
}
export async function getSettings(): Promise<Settings> {
  const [r] = await q<{ data: Partial<Settings> }>('SELECT data FROM settings WHERE id = 1')
  return { ...DEFAULTS, ...r?.data }
}

export async function saveProduct(c: PoolClient, b: Record<string, unknown>, id: number | null) {
  if (!CATEGORIES.includes(b.category as never)) throw new ApiError(400, 'invalid_category')
  const images = Array.isArray(b.images) ? b.images : []
  if (images.length > 4 || images.some((i) => typeof i !== 'string' || !UUID.test(i))) throw new ApiError(400, 'bad_image')
  const universal = b.universal === true
  const fits = !universal && Array.isArray(b.fits) ? (b.fits as Record<string, unknown>[]) : []
  if (!universal && !fits.length) throw new ApiError(400, 'required_fits')
  const vals = [
    b.category, str(b.name_uz, 150, 'name'), str(b.name_ru, 150), str(b.name_ky, 150),
    str(b.desc_uz, 2000), str(b.desc_ru, 2000), str(b.desc_ky, 2000),
    str(b.maker, 80), str(b.sku, 80), int(b.price, 1, 10_000_000_000, 'price'), b.in_stock !== false, universal, images,
  ]
  const cols = ['category', 'name_uz', 'name_ru', 'name_ky', 'desc_uz', 'desc_ru', 'desc_ky', 'maker', 'sku', 'price', 'in_stock', 'universal', 'images']
  if (id === null) {
    const r = await c.query(
      `INSERT INTO products (${cols.join(',')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(',')}) RETURNING id`, vals)
    id = r.rows[0].id as number
  } else {
    const old = await c.query('SELECT images FROM products WHERE id = $1 FOR UPDATE', [id])
    if (!old.rowCount) throw new ApiError(404, 'not_found')
    await c.query(
      `UPDATE products SET ${cols.map((n, i) => `${n}=$${i + 1}`).join(',')}, is_sample=false WHERE id=$${cols.length + 1}`,
      [...vals, id])
    const gone = (old.rows[0].images as string[]).filter((i) => !images.includes(i))
    if (gone.length) await c.query('DELETE FROM images WHERE id = ANY($1::uuid[]) AND NOT private', [gone])
    await c.query('DELETE FROM product_cars WHERE product_id = $1', [id])
  }
  for (const f of fits)
    await c.query(
      `INSERT INTO product_cars (product_id, model_id, year_from, year_to)
       SELECT $1, id, $3, $4 FROM car_models WHERE id = $2 ON CONFLICT DO NOTHING`,
      [id, int(f?.model_id, 1, 2147483647, 'fits'), optInt(f.year_from, 1950, 2100, 'year'), optInt(f.year_to, 1950, 2100, 'year')])
  const r = await c.query(`SELECT ${PRODUCT_COLS} FROM products p WHERE p.id = $1`, [id])
  return r.rows[0] as Product
}
