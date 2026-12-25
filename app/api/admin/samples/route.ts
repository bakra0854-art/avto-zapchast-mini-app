import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { route } from '@/lib/http'

export const DELETE = route(async (req) => {
  requireAdmin(req)
  await q('DELETE FROM products WHERE is_sample')
})
