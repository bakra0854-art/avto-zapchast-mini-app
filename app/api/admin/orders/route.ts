import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { route } from '@/lib/http'

export const GET = route(async (req) => {
  requireAdmin(req)
  const s = new URL(req.url).searchParams
  const status = s.get('status')
  const before = Number(s.get('before')) || 2147483647
  const items = await q(
    `SELECT id, created_at, username, customer_name, phone, address, lat, lng, comment, car, payment, items,
       subtotal::float8 AS subtotal, delivery::float8 AS delivery, total::float8 AS total, status, receipt_id IS NOT NULL AS has_receipt
     FROM orders WHERE ($1::text IS NULL OR status = $1) AND id < $2::int ORDER BY id DESC LIMIT 31`, [status, Math.trunc(before)])
  return { items: items.slice(0, 30), more: items.length > 30 }
})
