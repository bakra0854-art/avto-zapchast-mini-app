'use client'
import { useState } from 'react'
import { CAT_NAMES, price } from '@/lib/i18n'
import { fitsCar, type Product } from '@/lib/types'
import { pname, useApp } from './ctx'
import { Icon } from './icons'
import { Header, Photo, Stepper } from './ui'

export function ProductView({ p }: { p: Product }) {
  const { t, lang, car, cars, carName, push, cart, setQty, goTab } = useApp()
  const [at, setAt] = useState(0)
  const ok = fitsCar(p, car)
  const desc = (lang === 'ru' && p.desc_ru) || p.desc_uz
  const n = Math.max(1, p.images.length)
  return (
    <>
      <Header title={CAT_NAMES[p.category][lang]} />
      <div className="gal" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {Array.from({ length: n }, (_, i) => <div key={i}><Photo p={p} i={i} /></div>)}
      </div>
      {n > 1 && <div className="dots" aria-hidden>{p.images.map((id, i) => <i key={id} data-on={i === at} />)}</div>}

      <div className="pad">
        <h2 className="ptitle">{pname(p, lang)}</h2>
        <p className="pprice">{price(p.price, lang)}</p>

        {ok === null ? (
          <button className="fit ask" onClick={() => push({ t: 'car' })}><Icon n="car" /><span>{t.checkFit}</span><Icon n="next" size={18} /></button>
        ) : (
          <p className={`fit ${ok ? 'yes' : 'no'}`}><Icon n={ok ? 'check' : 'warn'} /><span>{p.universal ? t.universal : ok ? t.fits(carName) : t.notFits(carName)}</span></p>
        )}

        {(p.maker || p.sku) && (
          <dl className="specs">
            {p.maker && <div><dt>{t.maker}</dt><dd>{p.maker}</dd></div>}
            {p.sku && <div><dt>{t.sku}</dt><dd className="sku">{p.sku}</dd></div>}
          </dl>
        )}
        {desc && <><h3>{t.about}</h3><p className="desc">{desc}</p></>}
        {!p.universal && p.fits.length > 0 && (
          <>
            <h3>{t.fitsList}</h3>
            <ul className="fitlist">
              {p.fits.map((f) => {
                const m = cars.find((c) => c.id === f.model_id)
                return m && <li key={m.id}><span>{m.brand} {m.model}</span><small>{f.year_from || f.year_to ? `${f.year_from ?? m.year_from}–${f.year_to ?? m.year_to ?? ''}` : t.yearsAll}</small></li>
              })}
            </ul>
          </>
        )}
      </div>

      <footer className="foot">
        {!p.in_stock ? <button className="btn" disabled>{t.out}</button>
          : cart[p.id] ? <><Stepper id={p.id} wide /><button className="btn" onClick={() => goTab('cart')}>{t.goCart}</button></>
          : <button className="btn" onClick={() => setQty(p.id, 1)}>{t.add}</button>}
      </footer>
    </>
  )
}
