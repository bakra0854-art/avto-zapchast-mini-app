import { q } from '@/lib/db'
import { route } from '@/lib/http'
import { PRODUCT_COLS } from '@/lib/products'

const PAGE = 20
// Foydalanuvchi o' harfini turli apostroflar bilan yozadi, shuning uchun qidiruvda ular tashlab yuboriladi
const APOS = "'ʻʼ‘’`"
const num = (v: string | null) => (v && /^\d{1,9}$/.test(v) ? Number(v) : null)

export const GET = route(async (req) => {
  const s = new URL(req.url).searchParams
  const where: string[] = []
  const args: unknown[] = []
  const arg = (v: unknown) => `$${args.push(v)}`

  if (s.has('ids')) {
    const ids = s.get('ids')!.split(',').map(num).filter((n) => n !== null).slice(0, 50)
    return { items: await q(`SELECT ${PRODUCT_COLS} FROM products p WHERE p.id = ANY($1::int[])`, [ids]), next: null }
  }
  if (s.get('cat')) where.push(`p.category = ${arg(s.get('cat'))}`)
  const words = (s.get('q') ?? '').toLowerCase().slice(0, 100).split(/\s+/).filter(Boolean).slice(0, 6)
  for (const w of words) {
    const clean = [...w].filter((ch) => !APOS.includes(ch)).join('').replace(/[\\%_]/g, '\\$&')
    if (clean)
      where.push(`translate(lower(concat_ws(' ', p.name_uz, p.name_ru, p.maker, p.sku)), ${arg(APOS)}, '') LIKE ${arg(`%${clean}%`)}`)
  }
  const car = num(s.get('car'))
  if (car !== null) {
    const id = arg(car)
    const year = arg(num(s.get('year')))
    where.push(`(p.universal OR EXISTS (SELECT 1 FROM product_cars f WHERE f.product_id = p.id AND f.model_id = ${id}::int
      AND (${year}::int IS NULL OR (COALESCE(f.year_from, 0) <= ${year}::int AND COALESCE(f.year_to, 9999) >= ${year}::int))))`)
  }
  const offset = num(s.get('offset')) ?? 0
  const items = await q(
    `SELECT ${PRODUCT_COLS} FROM products p ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY p.in_stock DESC, p.id DESC LIMIT ${PAGE + 1} OFFSET ${arg(offset)}`, args)
  return { items: items.slice(0, PAGE), next: items.length > PAGE ? offset + PAGE : null }
})
