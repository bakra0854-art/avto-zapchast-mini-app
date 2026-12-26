import { adminIds } from './auth'
import { q } from './db'
import type { Order } from './types'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const sum = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ' ')} сом`

async function call(method: string, payload: BodyInit, headers?: HeadersInit) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN?.trim()}/${method}`, {
      method: 'POST', body: payload, headers, signal: AbortSignal.timeout(10_000),
    })
    if (!r.ok) console.error('telegram', method, r.status, await r.text())
  } catch (e) {
    // Xato matnida token bo'lgan URL chiqib ketmasligi uchun faqat nomini yozamiz
    console.error('telegram', method, (e as Error).name)
  }
}

export async function notifyOrder(id: number) {
  const [o] = await q<Order>(
    'SELECT *, subtotal::float8 AS subtotal, delivery::float8 AS delivery, total::float8 AS total FROM orders WHERE id=$1', [id])
  if (!o) return
  const items = o.items.map((i) => `• ${esc(i.name)}${i.sku ? ` (${esc(i.sku)})` : ''}: ${i.qty} × ${sum(i.price)}`)
  const shown = items.slice(0, 25)
  if (items.length > 25) shown.push(`… яна ${items.length - 25} хил маҳсулот (иловада кўринг)`)
  const text = [
    `<b>Янги буюртма №${o.id}</b>`, '',
    ...shown, '',
    `Етказиш: ${o.delivery === null ? 'келишилади' : o.delivery ? sum(o.delivery) : 'бепул'}`,
    `<b>Жами: ${sum(o.total)}</b>`,
    `Тўлов: ${o.payment === 'cash' ? 'нақд' : "пул ўтказмаси"}`, '',
    `Мижоз: ${esc(o.customer_name)}${o.username ? ` (@${esc(o.username)})` : ''}`,
    `Телефон: ${esc(o.phone)}`,
    `Манзил: ${esc(o.address)}`,
    ...(o.lat !== null ? [`<a href="https://maps.google.com/?q=${o.lat},${o.lng}">Харитада очиш</a>`] : []),
    ...(o.car ? [`Машина: ${esc(o.car)}`] : []),
    ...(o.comment ? [`Изоҳ: ${esc(o.comment)}`] : []),
  ].join('\n')
  await Promise.all(adminIds().map((chat_id) =>
    call('sendMessage', JSON.stringify({ chat_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
      { 'Content-Type': 'application/json' })))
}

export async function notifyReceipt(orderId: number, image: { data: Buffer; mime: string }) {
  await Promise.all(adminIds().map((chat) => {
    const f = new FormData()
    f.set('chat_id', chat)
    f.set('caption', `№${orderId} буюртма учун тўлов чеки`)
    f.set('photo', new Blob([new Uint8Array(image.data)], { type: image.mime }), 'chek.jpg')
    return call('sendPhoto', f)
  }))
}
