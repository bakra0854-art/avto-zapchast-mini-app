import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { route } from '@/lib/http'
import { readImage } from '@/lib/images'

export const POST = route(async (req) => {
  requireAdmin(req)
  const { data, mime } = await readImage(req)
  const [r] = await q('INSERT INTO images (mime, data) VALUES ($1,$2) RETURNING id', [mime, data])
  return r
})
