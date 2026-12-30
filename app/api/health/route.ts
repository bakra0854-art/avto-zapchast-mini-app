import { connection } from 'next/server'
import { adminIds } from '@/lib/auth'
import { q } from '@/lib/db'
import { route } from '@/lib/http'

const TOKEN = /^\d{6,}:[\w-]{30,}$/

/** Созламалар ҳолати. Очиқ манзил, шунинг учун фақат ҳа/йўқ қайтаради: қиймат ёки ўзгарувчи номи чиқмасин. */
export const GET = route(async () => {
  await connection()
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ''
  const [database, bot] = await Promise.all([
    q('SELECT 1').then(() => true, () => false),
    TOKEN.test(token)
      ? fetch(`https://api.telegram.org/bot${token}/getMe`, { signal: AbortSignal.timeout(8000) }).then((r) => r.ok, () => false)
      : false,
  ])
  return {
    database,
    tokenSet: !!token,
    tokenLooksRight: TOKEN.test(token),
    tokenAccepted: bot,
    tokenUnderOtherName: !token && Object.values(process.env).some((v) => TOKEN.test(v?.trim() ?? '')),
    adminSet: adminIds().length > 0,
  }
})
