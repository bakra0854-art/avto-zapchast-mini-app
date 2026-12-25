import { after } from 'next/server'
import { requireUser } from '@/lib/auth'
import { notifyOrder } from '@/lib/bot'
import { q } from '@/lib/db'
import { ApiError, UUID, body, int, route, str } from '@/lib/http'
import { getSettings } from '@/lib/products'

export const POST = route(async (req) => {
  const user = requireUser(req)
  const b = await body(req)
  if (typeof b.key !== 'string' || !UUID.test(b.key)) throw new ApiError(400, 'bad_request')
  const name = str(b.name, 100, 'name')
  const phone = str(b.phone, 30, 'phone')
  if (!/^\+?[\d\s()-]+$/.test(phone) || phone.replace(/\D/g, '').length < 9) throw new ApiError(400, 'invalid_phone')
  const address = str(b.address, 300, 'address')
  const payment = b.payment === 'card' ? 'card' : 'cash'
  const coord = (v: unknown, max: number) => (typeof v === 'number' && Math.abs(v) <= max ? v : null)
  const lat = coord(b.lat, 90)
  const lng = lat === null ? null : coord(b.lng, 180)

  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) throw new ApiError(400, 'empty_cart')
  const qty = new Map<number, number>()
  for (const i of b.items as { id?: unknown; qty?: unknown }[])
    qty.set(int(i?.id, 1, 2147483647, 'items'), int(i?.qty, 1, 99, 'items'))

  const settings = await getSettings()
  if (payment === 'card' && !settings.card_number) throw new ApiError(400, 'no_card')

  const cols = 'id, total::float8 AS total, delivery::float8 AS delivery, payment'
  const [same] = await q(`SELECT ${cols} FROM orders WHERE client_key = $1 AND user_id = $2`, [b.key, user.id])
  if (same) return same

  const [{ n }] = await q<{ n: number }>(
    `SELECT count(*)::int AS n FROM orders WHERE user_id = $1 AND created_at > now() - interval '10 minutes'`, [user.id])
  if (n >= 5) throw new ApiError(429, 'too_many')

  // Narx har doim bazadan olinadi, telefondan kelgan narxga ishonilmaydi
  const products = await q<{ id: number; name_uz: string; sku: string; price: number }>(
    'SELECT id, name_uz, sku, price::float8 AS price FROM products WHERE id = ANY($1::int[]) AND in_stock', [[...qty.keys()]])
  if (products.length !== qty.size) throw new ApiError(409, 'unavailable')
  const items = products.map((p) => ({ id: p.id, name: p.name_uz, sku: p.sku, price: p.price, qty: qty.get(p.id)! }))
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  if (typeof b.subtotal === 'number' && b.subtotal !== subtotal) throw new ApiError(409, 'price_changed')
  const delivery = settings.delivery_price

  const [order] = await q<{ id: number }>(
    `INSERT INTO orders (client_key, user_id, username, customer_name, phone, address, lat, lng, comment, car, payment, items, subtotal, delivery, total)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT (client_key) DO NOTHING RETURNING ${cols}`,
    [b.key, user.id, user.username ?? '', name, phone, address, lng === null ? null : lat, lng, str(b.comment, 500),
      str(b.car, 80), payment, JSON.stringify(items), subtotal, delivery, subtotal + (delivery ?? 0)])
  if (!order) throw new ApiError(409, 'duplicate')
  after(() => notifyOrder(order.id))
  return order
})
