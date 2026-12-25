import { after } from 'next/server'
import { requireUser } from '@/lib/auth'
import { notifyReceipt } from '@/lib/bot'
import { tx } from '@/lib/db'
import { ApiError, intId, route, type IdCtx } from '@/lib/http'
import { readImage } from '@/lib/images'

export const POST = route(async (req, ctx: IdCtx) => {
  const user = requireUser(req)
  const id = await intId(ctx)
  const image = await readImage(req)
  await tx(async (c) => {
    const o = await c.query(
      `SELECT 1 FROM orders WHERE id = $1 AND user_id = $2 AND payment = 'card' AND receipt_id IS NULL FOR UPDATE`, [id, user.id])
    if (!o.rowCount) throw new ApiError(404, 'not_found')
    const r = await c.query('INSERT INTO images (mime, data, private) VALUES ($1,$2,true) RETURNING id', [image.mime, image.data])
    await c.query('UPDATE orders SET receipt_id = $1 WHERE id = $2', [r.rows[0].id, id])
  })
  after(() => notifyReceipt(id, image))
})
