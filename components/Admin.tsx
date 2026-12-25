'use client'
import { useCallback, useEffect, useState } from 'react'
import { api, ClientError } from '@/lib/api'
import { ADMIN_ERR, dict, price, STATUS } from '@/lib/i18n'
import { confirmAsk, haptic } from '@/lib/tg'
import type { CarModel, Order, OrderStatus, Product, Settings } from '@/lib/types'
import { useApp } from './ctx'
import { Icon } from './icons'
import { Empty, Field, Photo, useDebounced } from './ui'

export const adminErr = (e: unknown) => {
  const c = e instanceof ClientError ? e.code : 'other'
  return ADMIN_ERR[c] ?? dict.uz.err[c] ?? dict.uz.err.other
}
const TABS = { orders: 'Buyurtmalar', products: 'Mahsulotlar', settings: 'Sozlamalar' }

export function Admin() {
  const [tab, setTab] = useState<keyof typeof TABS>('orders')
  return (
    <>
      <header className="top"><h1>Admin</h1></header>
      <div className="seg" role="tablist">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((k) => <button key={k} role="tab" aria-selected={k === tab} onClick={() => setTab(k)}>{TABS[k]}</button>)}
      </div>
      {tab === 'orders' ? <Orders /> : tab === 'products' ? <Products /> : <SettingsForm />}
    </>
  )
}

function Orders() {
  const { toast } = useApp()
  const [status, setStatus] = useState<OrderStatus | null>('new')
  const [items, setItems] = useState<Order[] | null>(null)
  const [more, setMore] = useState(false)
  const [err, setErr] = useState('')
  const load = useCallback(async (before?: number) => {
    setErr('')
    if (!before) setItems(null)
    try {
      const r = await api<{ items: Order[]; more: boolean }>(`admin/orders?${status ? `status=${status}&` : ''}${before ? `before=${before}` : ''}`)
      setItems((o) => (before ? [...(o ?? []), ...r.items] : r.items))
      setMore(r.more)
    } catch (e) { setErr(adminErr(e)) }
  }, [status])
  useEffect(() => { load() }, [load])

  async function move(o: Order, to: OrderStatus) {
    if (to === 'cancelled' && !(await confirmAsk(`№${o.id} buyurtma bekor qilinsinmi?`))) return
    try {
      await api(`admin/orders/${o.id}`, { method: 'PATCH', json: { status: to } })
      haptic.ok()
      toast(`№${o.id}: ${STATUS[to].toLowerCase()}`)
      setItems((l) => l?.flatMap((x) => (x.id !== o.id ? [x] : status ? [] : [{ ...x, status: to }])) ?? null)
    } catch (e) { toast(adminErr(e)) }
  }

  return (
    <>
      <div className="chips lone">
        {([['new', 'Yangi'], ['accepted', 'Qabul qilingan'], ['done', 'Yetkazilgan'], ['cancelled', 'Bekor qilingan'], [null, 'Hammasi']] as [OrderStatus | null, string][])
          .map(([k, l]) => <button key={l} aria-pressed={k === status} onClick={() => setStatus(k)}>{l}</button>)}
      </div>
      {err ? <Empty title={err} action="Qayta urinish" onAction={() => load()} />
        : !items ? <div className="pad" aria-busy><div className="sk w3" /><div className="sk w3" /></div>
        : !items.length ? <Empty title="Buyurtma yo'q" hint="Yangi buyurtma tushsa, bot sizga xabar yuboradi." />
        : items.map((o) => <OrderCard key={o.id} o={o} move={move} />)}
      {more && <div className="pad"><button className="btn soft" onClick={() => load(items!.at(-1)!.id)}>Yana ko'rsatish</button></div>}
    </>
  )
}

function OrderCard({ o, move }: { o: Order; move(o: Order, s: OrderStatus): void }) {
  const { toast } = useApp()
  const [receipt, setReceipt] = useState('')
  useEffect(() => () => { if (receipt) URL.revokeObjectURL(receipt) }, [receipt])
  return (
    <article className="order">
      <header><b>№{o.id}</b><time>{new Date(o.created_at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</time><span className={`tag ${o.status === "new" || o.status === "done" ? `t-${o.status}` : ""}`}>{STATUS[o.status]}</span></header>
      <ul>{o.items.map((i) => <li key={i.id}><span>{i.name}{i.sku && <small> {i.sku}</small>}</span><span>{i.qty} × {price(i.price, 'uz')}</span></li>)}</ul>
      <dl className="specs">
        <div><dt>Jami</dt><dd><b>{price(o.total, 'uz')}</b></dd></div>
        <div><dt>Yetkazish</dt><dd>{o.delivery === null ? 'Kelishiladi' : o.delivery ? price(o.delivery, 'uz') : 'Bepul'}</dd></div>
        <div><dt>To'lov</dt><dd>{o.payment === 'cash' ? 'Naqd' : o.has_receipt ? "O'tkazma, chek bor" : "O'tkazma, chek yo'q"}</dd></div>
        <div><dt>Mijoz</dt><dd>{o.customer_name}{o.username && <> (<a href={`https://t.me/${o.username}`} target="_blank" rel="noreferrer">@{o.username}</a>)</>}</dd></div>
        <div><dt>Telefon</dt><dd><a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a></dd></div>
        <div><dt>Manzil</dt><dd>{o.address}{o.lat !== null && <> <a href={`https://maps.google.com/?q=${o.lat},${o.lng}`} target="_blank" rel="noreferrer">Xaritada</a></>}</dd></div>
        {o.car && <div><dt>Mashina</dt><dd>{o.car}</dd></div>}
        {o.comment && <div><dt>Izoh</dt><dd>{o.comment}</dd></div>}
      </dl>
      {receipt && <img className="rcp" src={receipt} alt="To'lov cheki" />}
      <div className="acts">
        {o.has_receipt && !receipt && <button className="btn soft sm" onClick={() => api<Blob>(`admin/receipt/${o.id}`, { blob: true }).then((b) => setReceipt(URL.createObjectURL(b)), (e) => toast(adminErr(e)))}>Chekni ko'rish</button>}
        {o.status === 'new' && <button className="btn sm" onClick={() => move(o, 'accepted')}>Qabul qilish</button>}
        {o.status === 'accepted' && <button className="btn sm" onClick={() => move(o, 'done')}>Yetkazildi</button>}
        {(o.status === 'new' || o.status === 'accepted') && <button className="btn soft sm bad" onClick={() => move(o, 'cancelled')}>Bekor qilish</button>}
      </div>
    </article>
  )
}

function Products() {
  const { push, rev, bump, toast } = useApp()
  const [query, setQuery] = useState('')
  const dq = useDebounced(query.trim(), 300)
  const [items, setItems] = useState<Product[] | null>(null)
  const [next, setNext] = useState<number | null>(null)
  const [err, setErr] = useState('')
  const load = useCallback(async (offset = 0) => {
    setErr('')
    try {
      const r = await api<{ items: Product[]; next: number | null }>(`products?q=${encodeURIComponent(dq)}&offset=${offset}`)
      setItems((o) => (offset ? [...(o ?? []), ...r.items] : r.items))
      setNext(r.next)
    } catch (e) { setErr(adminErr(e)) }
  }, [dq])
  useEffect(() => { load() }, [load, rev])
  return (
    <>
      <div className="pad tools">
        <button className="btn" onClick={() => push({ t: 'edit', p: null })}><Icon n="plus" size={20} />Mahsulot qo'shish</button>
        <div className="search"><Icon n="search" size={20} /><input type="search" placeholder="Nomi yoki artikuli" aria-label="Mahsulot qidirish" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        {items?.some((p) => p.is_sample) && (
          <button className="link bad" onClick={async () => {
            if (!(await confirmAsk("Barcha namunaviy mahsulotlar o'chirilsinmi? O'zingiz qo'shgan yoki tahrirlaganlaringiz qoladi."))) return
            try { await api('admin/samples', { method: 'DELETE' }); toast("Namunalar o'chirildi"); bump() } catch (e) { toast(adminErr(e)) }
          }}><Icon n="trash" size={18} />Namunalarni o'chirish</button>
        )}
      </div>
      {err ? <Empty title={err} action="Qayta urinish" onAction={() => load()} />
        : !items ? <div className="pad" aria-busy><div className="sk w3" /></div>
        : !items.length ? <Empty title="Mahsulot topilmadi" hint="Yuqoridagi tugma orqali yangi mahsulot qo'shing." />
        : <ul className="lines">{items.map((p) => (
            <li key={p.id}><button className="edit" onClick={() => push({ t: 'edit', p })}>
              <span className="pic"><Photo key={p.images[0]} p={p} /></span>
              <span><span className="nm">{p.name_uz}</span><small>{p.is_sample ? 'Namuna' : p.sku}{!p.in_stock && " · sotuvda yo'q"}</small><b>{price(p.price, 'uz')}</b></span>
              <Icon n="next" size={18} />
            </button></li>))}</ul>}
      {next !== null && <div className="pad"><button className="btn soft" onClick={() => load(next)}>Yana ko'rsatish</button></div>}
    </>
  )
}

function SettingsForm() {
  const { settings, setSettings, toast } = useApp()
  const [f, setF] = useState({ ...settings, delivery_price: settings.delivery_price === null ? '' : String(settings.delivery_price) })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((o) => ({ ...o, [k]: e.target.value }))
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setErr('')
    const d = f.delivery_price.replace(/\s/g, '')
    try {
      setSettings(await api<Settings>('admin/settings', { method: 'PUT', json: { ...f, delivery_price: d ? Number(d) : null } }))
      haptic.ok(); toast('Saqlandi')
    } catch (x) { haptic.fail(); setErr(adminErr(x)) }
    setBusy(false)
  }
  return (
    <>
      <form className="pad form" onSubmit={submit}>
        <h2>Do'kon</h2>
        <Field label="Do'kon nomi" maxLength={60} value={f.shop_name} onChange={set('shop_name')} />
        <Field label="Telefon" type="tel" maxLength={30} placeholder="+996 555 12 34 56" value={f.phone} onChange={set('phone')} />
        <Field label="Telegram" hint="mijozlar yozishi uchun" maxLength={40} placeholder="@dokonim" value={f.telegram} onChange={set('telegram')} />
        <Field label="Yetkazish hududi" maxLength={60} placeholder="O'sh shahri" value={f.city} onChange={set('city')} />
        <Field label="Ish vaqti" maxLength={60} placeholder="Har kuni 9:00–19:00" value={f.hours} onChange={set('hours')} />
        <Field label="Yetkazish narxi, som" hint="bo'sh: kelishiladi, 0: bepul" inputMode="numeric" value={f.delivery_price} onChange={set('delivery_price')} />
        <h2>Pul o'tkazmasi</h2>
        <Field label="Karta yoki telefon raqami" hint="bo'sh bo'lsa, faqat naqd" inputMode="numeric" maxLength={25} placeholder="+996 555 12 34 56" value={f.card_number} onChange={set('card_number')} />
        <Field label="Bank va qabul qiluvchi" maxLength={60} placeholder="MBank, Ali V." value={f.card_holder} onChange={set('card_holder')} />
        {err && <p className="ferr" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Saqlanmoqda…' : 'Saqlash'}</button>
      </form>
      <Cars />
    </>
  )
}

function Cars() {
  const { cars, setCars, toast } = useApp()
  const empty = { brand: '', model: '', year_from: '', year_to: '' }
  const [f, setF] = useState(empty)
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((o) => ({ ...o, [k]: e.target.value }))
  async function add(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    try {
      const c = await api<CarModel>('admin/cars', { json: { ...f, year_from: Number(f.year_from), year_to: f.year_to ? Number(f.year_to) : null } })
      setCars([...cars, c].sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`)))
      setF({ ...empty, brand: f.brand }); toast("Qo'shildi")
    } catch (x) { setErr(adminErr(x)) }
  }
  async function del(c: CarModel) {
    if (!(await confirmAsk(`${c.brand} ${c.model} ro'yxatdan o'chirilsinmi?`))) return
    try { await api(`admin/cars/${c.id}`, { method: 'DELETE' }); setCars(cars.filter((x) => x.id !== c.id)) } catch (x) { toast(adminErr(x)) }
  }
  return (
    <>
      <form className="pad form" onSubmit={add}>
        <h2>Mashina modellari</h2>
        <div className="two"><Field label="Marka" maxLength={40} placeholder="Chevrolet" value={f.brand} onChange={set('brand')} /><Field label="Model" maxLength={40} placeholder="Cobalt" value={f.model} onChange={set('model')} /></div>
        <div className="two"><Field label="Yildan" inputMode="numeric" maxLength={4} placeholder="2013" value={f.year_from} onChange={set('year_from')} /><Field label="Yilgacha" hint="ixtiyoriy" inputMode="numeric" maxLength={4} value={f.year_to} onChange={set('year_to')} /></div>
        {err && <p className="ferr" role="alert">{err}</p>}
        <button className="btn soft">Model qo'shish</button>
      </form>
      <ul className="fitlist inset">{cars.map((c) => (
        <li key={c.id}><span>{c.brand} {c.model}</span><small>{c.year_from}–{c.year_to ?? ''}</small><button className="ib" onClick={() => del(c)} aria-label={`${c.brand} ${c.model} ni o'chirish`}><Icon n="trash" size={18} /></button></li>
      ))}</ul>
    </>
  )
}
