'use client'
import { useEffect, useId, useState } from 'react'
import { price } from '@/lib/i18n'
import { tg } from '@/lib/tg'
import type { CarModel, Product } from '@/lib/types'
import { useApp } from './ctx'
import { Art, Icon } from './icons'

export function Header({ title, children }: { title: string; children?: React.ReactNode }) {
  const { pop, t } = useApp()
  return (
    <header className="bar">
      {!tg() && <button className="ib" onClick={pop} aria-label={t.back}><Icon n="back" /></button>}
      <h1>{title}</h1>
      {children}
    </header>
  )
}

export function Photo({ p, i = 0 }: { p: Pick<Product, 'images' | 'category'>; i?: number }) {
  const [bad, setBad] = useState(false)
  const id = p.images[i]
  return id && !bad
    ? <img src={`/api/img/${id}`} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} />
    : <Art c={p.category} />
}

export function Plate({ car, year }: { car: CarModel; year: number }) {
  return (
    <span className="plate">
      <b>{year}</b>
      <span>{car.model}</span>
      <i aria-hidden><u /><u /><u /></i>
    </span>
  )
}

export function Stepper({ id, wide }: { id: number; wide?: boolean }) {
  const { cart, setQty, t } = useApp()
  const n = cart[id] ?? 0
  return (
    <div className={`step${wide ? ' wide' : ''}`}>
      <button onClick={() => setQty(id, n - 1)} aria-label={t.less}><Icon n="minus" size={20} /></button>
      <span aria-live="polite">{n}</span>
      <button onClick={() => setQty(id, n + 1)} disabled={n >= 99} aria-label={t.more}><Icon n="plus" size={20} /></button>
    </div>
  )
}

export function Field({ label, hint, error, children, ...input }: { label: string; hint?: string; error?: string; children?: (id: string) => React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'children'>) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}{hint && <small> ({hint})</small>}</label>
      {children ? children(id) : <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}e` : undefined} {...input} />}
      {error && <p className="ferr" id={`${id}e`}>{error}</p>}
    </div>
  )
}

export function Empty({ title, hint, action, onAction }: { title: string; hint?: string; action?: string; onAction?: () => void }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {hint && <p>{hint}</p>}
      {action && <button className="btn soft" onClick={onAction}>{action}</button>}
    </div>
  )
}

export function Totals({ subtotal }: { subtotal: number }) {
  const { settings: { delivery_price: d }, t, lang } = useApp()
  return (
    <dl className="totals">
      <div><dt>{t.goods}</dt><dd>{price(subtotal, lang)}</dd></div>
      <div><dt>{t.delivery}</dt><dd>{d === null ? t.negotiable : d ? price(d, lang) : t.free}</dd></div>
      <div className="sum"><dt>{t.total}</dt><dd>{price(subtotal + (d ?? 0), lang)}</dd></div>
    </dl>
  )
}

export function useDebounced<T>(v: T, ms: number) {
  const [d, set] = useState(v)
  useEffect(() => { const h = setTimeout(() => set(v), ms); return () => clearTimeout(h) }, [v, ms])
  return d
}
