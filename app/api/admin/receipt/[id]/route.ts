import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { ApiError, intId, route, type IdCtx } from '@/lib/http'

export const GET = route(async (req, ctx: IdCtx) => {
  requireAdmin(req)
  const [img] = await q<{ mime: string; data: Buffer }>(
    'SELECT i.mime, i.data FROM orders o JOIN images i ON i.id = o.receipt_id WHERE o.id = $1', [await intId(ctx)])
  if (!img) throw new ApiError(404, 'not_found')
  return new Response(new Uint8Array(img.data), { headers: { 'Content-Type': img.mime, 'Cache-Control': 'no-store' } })
})
