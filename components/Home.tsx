'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'
import { CAT_NAMES, price } from '@/lib/i18n'
import { CATEGORIES, type Category, type Product } from '@/lib/types'
import { pname, useApp } from './ctx'
import { Art, Icon } from './icons'
import { Empty, Photo, Plate, Stepper, useDebounced } from './ui'

export function Home({ cat, setCat }: { cat: Category | null; setCat(c: Category | null): void }) {
  const { t, lang, setLang, settings, cars, car, setCar, push, me, rev } = useApp()
  const [query, setQuery] = useState('')
  const dq = useDebounced(query.trim(), 300)
  const [items, setItems] = useState<Product[] | null>(null)
  const [next, setNext] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const chips = useRef<HTMLDivElement>(null)
  const model = cars.find((c) => c.id === car?.modelId)

  const params = new URLSearchParams()
  if (cat) params.set('cat', cat)
  if (dq) params.set('q', dq)
  if (car) { params.set('car', String(car.modelId)); params.set('year', String(car.year)) }
  const key = params.toString()
  const live = useRef(key)
  live.current = key

  const first = useCallback((signal?: AbortSignal) => {
    setItems(null); setNext(null); setFailed(false)
    api<{ items: Product[]; next: number | null }>(`products?${key}`, { signal }).then(
      (r) => { setItems(r.items); setNext(r.next) },
      (e) => { if (e.name !== 'AbortError') setFailed(true) })
  }, [key])
  useEffect(() => {
    const c = new AbortController()
    first(c.signal)
    return () => c.abort()
  }, [first, rev])

  useEffect(() => {
    if (next === null || !sentinel.current) return
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      o.disconnect()
      api<{ items: Product[]; next: number | null }>(`products?${key}&offset=${next}`).then((r) => {
        if (live.current !== key) return
        setItems((old) => [...(old ?? []), ...r.items.filter((x) => !old?.some((y) => y.id === x.id))])
        setNext(r.next)
      }, () => setFailed(true))
    }, { rootMargin: '600px' })
    o.observe(sentinel.current)
    return () => o.disconnect()
  }, [next, key])

  useEffect(() => { chips.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [cat])

  const filtering = !!cat || !!dq
  const pending = me?.awaitingReceipt[0]
  const title = cat ? CAT_NAMES[cat][lang] : model ? t.partsFor(model.model) : t.allParts

  return (
    <>
      <header className="top">
        <h1>{settings.shop_name}</h1>
        <button className="lang" onClick={() => setLang(lang === 'uz' ? 'ru' : 'uz')} aria-label={`${t.language}: ${lang === 'uz' ? "O'zbekcha" : 'Русский'}`}>
          <span data-on={lang === 'uz'}>UZ</span><span data-on={lang === 'ru'}>RU</span>
        </button>
      </header>

      <div className="sticky">
        <div className="search">
          <Icon n="search" size={20} />
          <input type="search" enterKeyHint="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
          {query && <button className="ib" onClick={() => setQuery('')} aria-label={t.clear}><Icon n="close" size={18} /></button>}
        </div>
        {filtering && (
          <div className="chips" ref={chips}>
            <button aria-pressed={!cat} onClick={() => setCat(null)}>{t.all}</button>
            {CATEGORIES.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{CAT_NAMES[c][lang]}</button>)}
          </div>
        )}
      </div>

      {pending && !filtering && (
        <button className="note" onClick={() => push({ t: 'done', o: pending })}>
          <span>{t.receiptPending(pending.id)}</span><b>{t.sendReceipt}</b>
        </button>
      )}

      {model && car ? (
        <section className="mycar on">
          <button className="pick" onClick={() => push({ t: 'car' })}>
            <small>{t.myCar}<em>{t.change}</em></small>
            <Plate car={model} year={car.year} />
          </button>
          <button className="ib" onClick={() => setCar(null)} aria-label={t.removeCar}><Icon n="close" size={20} /></button>
        </section>
      ) : !filtering && (
        <button className="mycar" onClick={() => push({ t: 'car' })}>
          <Icon n="car" size={32} />
          <span><b>{t.pickCar}</b><small>{t.pickCarHint}</small></span>
          <Icon n="next" size={20} />
        </button>
      )}

      {!filtering && (
        <section className="cats" aria-label={t.categories}>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)}><span><Art c={c} /></span>{CAT_NAMES[c][lang]}</button>
          ))}
        </section>
      )}

      <h2 className="sec">{title}</h2>
      {items?.length ? (
        <div className="grid">{items.map((p) => <Card key={p.id} p={p} />)}</div>
      ) : items && !failed ? (
        filtering || car
          ? <Empty title={t.nothing} hint={t.nothingHint} action={t.resetFilters} onAction={() => { setQuery(''); setCat(null); setCar(null) }} />
          : <Empty title={t.noProducts} hint={t.noProductsHint} />
      ) : !failed && <div className="skg" aria-busy>{[0, 1, 2, 3].map((i) => <div key={i} className="sk w4" />)}</div>}
      {failed && <Empty title={t.loadFail} hint={t.loadFailHint} action={t.retry} onAction={() => first()} />}
      {next !== null && !failed && <div ref={sentinel} className="more" aria-busy>{t.loading}…</div>}
    </>
  )
}

function Card({ p }: { p: Product }) {
  const { t, lang, push, cart, setQty } = useApp()
  return (
    <article className={`card${p.in_stock ? '' : ' off'}`}>
      <button className="hit" onClick={() => push({ t: 'product', p })}>
        <span className="pic"><Photo p={p} /></span>
        <span className="nm">{pname(p, lang)}</span>
        {p.maker && <small>{p.maker}</small>}
        <b>{price(p.price, lang)}</b>
      </button>
      {!p.in_stock ? <span className="outs">{t.out}</span>
        : cart[p.id] ? <Stepper id={p.id} />
        : <button className="btn soft sm" onClick={() => setQty(p.id, 1)}>{t.add}</button>}
    </article>
  )
}
