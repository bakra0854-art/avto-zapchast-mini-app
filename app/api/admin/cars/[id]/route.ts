import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { ApiError, intId, route, type IdCtx } from '@/lib/http'

export const DELETE = route(async (req, ctx: IdCtx) => {
  requireAdmin(req)
  const id = await intId(ctx)
  const used = await q('SELECT 1 FROM product_cars WHERE model_id = $1 LIMIT 1', [id])
  if (used.length) throw new ApiError(409, 'car_used')
  await q('DELETE FROM car_models WHERE id = $1', [id])
})
