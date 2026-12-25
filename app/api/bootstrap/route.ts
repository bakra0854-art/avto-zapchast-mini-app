import { q } from '@/lib/db'
import { route } from '@/lib/http'
import { getSettings } from '@/lib/products'

export const GET = route(async () => {
  const [settings, cars] = await Promise.all([
    getSettings(),
    q('SELECT id, brand, model, year_from, year_to FROM car_models ORDER BY brand, model'),
  ])
  return { settings, cars }
})
