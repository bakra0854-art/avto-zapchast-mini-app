import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { ApiError, body, optInt, route, str } from '@/lib/http'

export const PUT = route(async (req) => {
  requireAdmin(req)
  const b = await body(req)
  const card = str(b.card_number, 30).replace(/\D/g, '')
  if (card && !/^(\d{16}|996\d{9})$/.test(card)) throw new ApiError(400, 'invalid_card')
  const telegram = str(b.telegram, 40).replace(/^(https?:\/\/)?(t\.me\/)?@?/, '')
  if (telegram && !/^\w{4,32}$/.test(telegram)) throw new ApiError(400, 'invalid_telegram')
  const data = {
    shop_name: str(b.shop_name, 60, 'name'), phone: str(b.phone, 30), telegram,
    city: str(b.city, 60), hours: str(b.hours, 60), card_number: card, card_holder: str(b.card_holder, 60),
    delivery_price: optInt(b.delivery_price, 0, 100_000_000, 'delivery'),
  }
  await q('UPDATE settings SET data = $1 WHERE id = 1', [JSON.stringify(data)])
  return data
})
