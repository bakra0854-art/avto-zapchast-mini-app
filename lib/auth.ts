import { createHmac, timingSafeEqual } from 'node:crypto'
import { ApiError } from './http'

export type TgUser = { id: number; first_name?: string; last_name?: string; username?: string }
const MAX_AGE = 24 * 3600

/** Telegram initData imzosini tekshiradi: core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app */
export function verifyInitData(initData: string, token: string, now = Date.now()): TgUser | null {
  const params = new URLSearchParams(initData)
  const hash = params.get('hash') ?? ''
  if (!/^[0-9a-f]{64}$/.test(hash)) return null
  params.delete('hash')
  const check = [...params].map(([k, v]) => `${k}=${v}`).sort().join('\n')
  const secret = createHmac('sha256', 'WebAppData').update(token).digest()
  const expected = createHmac('sha256', secret).update(check).digest()
  if (!timingSafeEqual(expected, Buffer.from(hash, 'hex'))) return null
  if (now / 1000 - Number(params.get('auth_date')) > MAX_AGE) return null
  try {
    const user = JSON.parse(params.get('user') ?? '')
    return Number.isSafeInteger(user?.id) ? user : null
  } catch {
    return null
  }
}

export const adminIds = () => (process.env.ADMIN_IDS ?? '').split(/[\s,]+/).filter((s) => /^\d+$/.test(s))
export const isAdmin = (u: TgUser) => adminIds().includes(String(u.id))

export function requireUser(req: Request): TgUser {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  if (!token) throw new ApiError(503, 'not_configured')
  const header = req.headers.get('authorization') ?? ''
  const user = header.startsWith('tma ') ? verifyInitData(header.slice(4), token) : null
  if (!user) throw new ApiError(401, 'unauthorized')
  return user
}

export function requireAdmin(req: Request): TgUser {
  const user = requireUser(req)
  if (!isAdmin(user)) throw new ApiError(403, 'forbidden')
  return user
}
