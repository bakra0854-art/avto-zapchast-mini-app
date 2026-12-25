'use client'
import { price } from '@/lib/i18n'
import { fitsCar } from '@/lib/types'
import { pname, useApp } from './ctx'
import { Icon } from './icons'
import { Empty, Photo, Stepper, Totals } from './ui'
import { useCartItems } from './useCart'

export function Cart() {
  const { t, lang, cart, car, carName, setQty, goTab, push } = useApp()
  const { items, subtotal, failed, load } = useCartItems()
  if (failed) return <Empty title={t.loadFail} hint={t.loadFailHint} action={t.retry} onAction={load} />
  if (!items) return <div className="pad" aria-busy><div className="sk w3" /><div className="sk w3" /></div>
  if (!items.length) return <Empty title={t.emptyCart} hint={t.emptyCartHint} action={t.toShop} onAction={() => goTab('shop')} />
  const blocked = items.some((p) => !p.in_stock)
  return (
    <>
      <header className="top"><h1>{t.cart}</h1></header>
      <ul className="lines">
        {items.map((p) => (
          <li key={p.id}>
            <button className="pic" onClick={() => push({ t: 'product', p })} aria-label={pname(p, lang)}><Photo p={p} /></button>
            <div>
              <span className="nm">{pname(p, lang)}</span>
              {!p.in_stock ? <small className="bad">{t.unavailableItem}</small>
                : fitsCar(p, car) === false && <small className="bad">{t.notFits(carName)}</small>}
              <div className="row">
                <b>{price(p.price * cart[p.id], lang)}</b>
                {p.in_stock
                  ? <Stepper id={p.id} />
                  : <button className="btn soft sm" onClick={() => setQty(p.id, 0)}><Icon n="trash" size={18} />{t.remove}</button>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Totals subtotal={subtotal} />
      <div className="dock"><button className="btn" disabled={blocked} onClick={() => push({ t: 'checkout' })}>{t.toCheckout}</button></div>
    </>
  )
}
