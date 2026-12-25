import { q } from '@/lib/db'
import { ApiError, UUID, route, type IdCtx } from '@/lib/http'

export const GET = route(async (_req, ctx: IdCtx) => {
  const { id } = await ctx.params
  const [img] = UUID.test(id)
    ? await q<{ mime: string; data: Buffer }>('SELECT mime, data FROM images WHERE id = $1 AND NOT private', [id])
    : []
  if (!img) throw new ApiError(404, 'not_found')
  return new Response(new Uint8Array(img.data), {
    headers: {
      'Content-Type': img.mime,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  })
})
