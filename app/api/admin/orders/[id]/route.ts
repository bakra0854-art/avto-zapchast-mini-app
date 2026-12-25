import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { ApiError, body, intId, route, type IdCtx } from '@/lib/http'

export const PATCH = route(async (req, ctx: IdCtx) => {
  requireAdmin(req)
  const { status } = await body(req)
  if (!['new', 'accepted', 'done', 'cancelled'].includes(status as string)) throw new ApiError(400, 'bad_request')
  const r = await q('UPDATE orders SET status = $1 WHERE id = $2 RETURNING id', [status, await intId(ctx)])
  if (!r.length) throw new ApiError(404, 'not_found')
})
