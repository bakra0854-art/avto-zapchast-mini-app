import { requireAdmin } from '@/lib/auth'
import { tx } from '@/lib/db'
import { ApiError, body, intId, route, type IdCtx } from '@/lib/http'
import { saveProduct } from '@/lib/products'

export const PUT = route(async (req, ctx: IdCtx) => {
  requireAdmin(req)
  const id = await intId(ctx)
  const b = await body(req)
  return tx((c) => saveProduct(c, b, id))
})

export const DELETE = route(async (req, ctx: IdCtx) => {
  requireAdmin(req)
  const id = await intId(ctx)
  await tx(async (c) => {
    const r = await c.query('DELETE FROM products WHERE id = $1 RETURNING images', [id])
    if (!r.rowCount) throw new ApiError(404, 'not_found')
    await c.query('DELETE FROM images WHERE id = ANY($1::uuid[]) AND NOT private', [r.rows[0].images])
  })
})
