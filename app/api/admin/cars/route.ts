import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { ApiError, body, int, optInt, route, str } from '@/lib/http'

export const POST = route(async (req) => {
  requireAdmin(req)
  const b = await body(req)
  const from = int(b.year_from, 1950, 2100, 'year')
  const to = optInt(b.year_to, from, 2100, 'year')
  const [r] = await q(
    `INSERT INTO car_models (brand, model, year_from, year_to) VALUES ($1,$2,$3,$4)
     ON CONFLICT DO NOTHING RETURNING id, brand, model, year_from, year_to`,
    [str(b.brand, 40, 'brand'), str(b.model, 40, 'model'), from, to])
  if (!r) throw new ApiError(409, 'car_exists')
  return r
})
