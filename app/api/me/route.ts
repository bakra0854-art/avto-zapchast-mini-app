import { isAdmin, requireUser } from '@/lib/auth'
import { q } from '@/lib/db'
import { route } from '@/lib/http'

export const GET = route(async (req) => {
  const user = requireUser(req)
  const awaitingReceipt = await q(
    `SELECT id, total::float8 AS total, delivery::float8 AS delivery, payment FROM orders
     WHERE user_id = $1 AND payment = 'card' AND receipt_id IS NULL AND status IN ('new', 'accepted')
       AND created_at > now() - interval '3 days' ORDER BY id DESC`, [user.id])
  return { isAdmin: isAdmin(user), awaitingReceipt }
})
