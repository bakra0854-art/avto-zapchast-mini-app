'use client'
import { useRef, useState } from 'react'
import { api, ClientError, shrink } from '@/lib/api'
import { price } from '@/lib/i18n'
import { haptic, requestLocation, requestPhone, tg } from '@/lib/tg'
import type { Payment, PlacedOrder } from '@/lib/types'
import { useApp } from './ctx'
import { Icon } from './icons'
import { Field, Header, Totals } from './ui'
import { useCartItems } from './useCart'

const remembered = () => { try { return JSON.parse(localStorage.getItem('contact') ?? '{}') } catch { return {} } }

export function Checkout() {
  const { t, settings, cart, carName, clearCart, replace, reloadMe, errText, toast } = useApp()
  const { items, subtotal, load } = useCartItems()
  const [f, setF] = useState(() => {
    const u = tg()?.initDataUnsafe.user
    return { name: [u?.first_name, u?.last_name].filter(Boolean).join(' '), phone: '', address: '', comment: '', ...remembered() } as { name: string; phone: string; address: string; comment: string }
  })
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [pay, setPay] = useState<Payment>('cash')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<{ code: string; text: string } | null>(null)
  // Bir xil kalit: internet uzilib qayta bosilsa ham ikkinchi buyurtma yaratilmaydi
  const key = useRef('')
  const form = useRef<HTMLFormElement>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setF((o) => ({ ...o, [k]: e.target.value })); setErr(null) }
  const fieldErr = (k: string) => (err?.code.endsWith(`_${k}`) ? err.text : undefined)

  const fail = (code: string) => {
    haptic.fail()
    setErr({ code, text: errText(new ClientError(code)) })
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy || !items?.length) return
    if (!f.name.trim()) return fail('required_name')
    if (!f.phone.trim()) return fail('required_phone')
    if (f.phone.replace(/\D/g, '').length < 9) return fail('invalid_phone')
    if (!f.address.trim()) return fail('required_address')
    setBusy(true)
    setErr(null)
    key.current ||= crypto.randomUUID()
    try {
      const o = await api<PlacedOrder>('orders', { json: {
        ...f, ...loc, key: key.current, car: carName, payment: pay, subtotal,
        items: items.map((p) => ({ id: p.id, qty: cart[p.id] })),
      } })
      try { localStorage.setItem('contact', JSON.stringify({ name: f.name, phone: f.phone, address: f.address })) } catch { /* ixtiyoriy */ }
      haptic.ok()
      clearCart()
      reloadMe()
      replace({ t: 'done', o })
    } catch (x) {
      const code = x instanceof ClientError ? x.code : 'other'
      if (code === 'price_changed' || code === 'unavailable') load()
      fail(code)
      setBusy(false)
    }
  }

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <Header title={t.checkout} />
      <div className="pad form">
        <h2>{t.contact}</h2>
        <Field label={t.name} autoComplete="name" maxLength={100} value={f.name} onChange={set('name')} error={fieldErr('name')} />
        <Field label={t.phone} type="tel" autoComplete="tel" maxLength={30} placeholder="+996 555 12 34 56" value={f.phone} onChange={set('phone')} error={fieldErr('phone')} />
        {tg()?.isVersionAtLeast('6.9') && !f.phone && (
          <button type="button" className="link" onClick={async () => { const p = await requestPhone(); if (p) set('phone')({ target: { value: p.startsWith('+') ? p : `+${p}` } }) }}><Icon n="phone" size={18} />{t.useTgPhone}</button>
        )}

        <h2>{t.delivery}</h2>
        <Field label={t.address} autoComplete="street-address" maxLength={300} placeholder={t.addressPh} value={f.address} onChange={set('address')} error={fieldErr('address')} />
        {loc
          ? <p className="link ok"><Icon n="check" size={18} />{t.locationAdded}<button type="button" className="ib" onClick={() => setLoc(null)} aria-label={t.remove}><Icon n="close" size={16} /></button></p>
          : <button type="button" className="link" disabled={locating} onClick={async () => {
              setLocating(true)
              const l = await requestLocation()
              setLocating(false)
              if (l) setLoc(l)
              else toast(t.locationFail)
            }}><Icon n="pin" size={18} />{locating ? `${t.loading}…` : t.sendLocation}</button>}
        <Field label={t.comment} hint={t.optional} maxLength={500} value={f.comment} onChange={set('comment')} />

        <h2>{t.payment}</h2>
        <div className="radios" role="radiogroup" aria-label={t.payment}>
          {([['cash', t.cash, t.cashHint], ...(settings.card_number ? [['card', t.card, t.cardHint]] : [])] as [Payment, string, string][]).map(([k, a, b]) => (
            <label key={k}><input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} /><span><b>{a}</b><small>{b}</small></span></label>
          ))}
        </div>
      </div>
      <Totals subtotal={subtotal} />
      {err && <p className="alert" role="alert">{err.text}</p>}
      <footer className="foot"><button className="btn" disabled={busy || !items?.length}>{busy ? `${t.placing}…` : t.place}</button></footer>
    </form>
  )
}

export function Done({ o }: { o: PlacedOrder }) {
  const { t, lang, settings, goTab, toast, errText, reloadMe } = useApp()
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle')
  const card = o.payment === 'card' && settings.card_number

  async function upload(file: File) {
    setState('busy')
    try {
      await api(`orders/${o.id}/receipt`, { file: await shrink(file, 1600) })
      haptic.ok()
      setState('sent')
      reloadMe()
    } catch (e) {
      haptic.fail()
      toast(errText(e))
      setState('idle')
    }
  }
  return (
    <>
      <Header title={t.checkout} />
      <div className="done">
        <span className="tick"><Icon n="check" size={36} /></span>
        <h2>{t.placed}</h2>
        <p className="ono">№{o.id}</p>
        <p className="muted">{t.placedHint}</p>
      </div>
      {card ? (
        <section className="paycard">
          <small>{t.transferTo}</small>
          <p className="num">{card.length === 16 ? card.replace(/(\d{4})(?=\d)/g, '$1 ') : `+${card.replace(/^(\d{3})(\d{3})(\d{3})/, '$1 $2 $3 ')}`}</p>
          {settings.card_holder && <p>{settings.card_holder}</p>}
          <button className="btn soft sm" onClick={async () => {
            try { await navigator.clipboard.writeText(card); toast(t.copied) } catch { toast(card) }
          }}><Icon n="copy" size={18} />{t.copy}</button>
          <dl className="totals flat"><div className="sum"><dt>{t.total}</dt><dd>{price(o.total, lang)}</dd></div></dl>
          {o.delivery === null && <p className="muted">{t.deliveryExtra}</p>}
          {state === 'sent'
            ? <p className="fit yes"><Icon n="check" /><span>{t.receiptSent}</span></p>
            : <>
                <p className="muted">{t.receiptHint}</p>
                <label className={`btn${state === 'busy' ? ' dis' : ''}`}>
                  <Icon n="camera" size={20} />{state === 'busy' ? `${t.sending}…` : t.sendReceipt}
                  <input type="file" accept="image/*" className="vh" disabled={state === 'busy'} onChange={(e) => { const x = e.target.files?.[0]; e.target.value = ''; if (x) upload(x) }} />
                </label>
              </>}
        </section>
      ) : <dl className="totals"><div className="sum"><dt>{t.total}</dt><dd>{price(o.total, lang)}</dd></div>{o.delivery === null && <p className="muted">{t.deliveryExtra}</p>}</dl>}
      <div className="pad"><button className="btn soft" onClick={() => goTab('shop')}>{t.continueShopping}</button></div>
    </>
  )
}
