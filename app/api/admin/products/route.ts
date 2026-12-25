import { requireAdmin } from '@/lib/auth'
import { tx } from '@/lib/db'
import { body, route } from '@/lib/http'
import { saveProduct } from '@/lib/products'

export const POST = route(async (req) => {
  requireAdmin(req)
  const b = await body(req)
  return tx((c) => saveProduct(c, b, null))
})
