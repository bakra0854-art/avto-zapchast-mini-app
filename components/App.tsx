'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api, ClientError } from '@/lib/api'
import { dict, LANGS } from '@/lib/i18n'
import { haptic, initTelegram, tg } from '@/lib/tg'
import type { Bootstrap, Category, Lang, Me } from '@/lib/types'
import { Admin } from './Admin'
import { AppCtx, type Car, type Ctx, type Tab, type View } from './ctx'
import { CarPicker } from './CarPicker'
import { Cart } from './Cart'
import { Checkout, Done } from './Checkout'
import { Home } from './Home'
import { Icon } from './icons'
import { Info } from './Info'
import { ProductEdit } from './ProductEdit'
import { ProductView } from './ProductView'
import { Empty } from './ui'

const load = <T,>(k: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? fallback } catch { return fallback }
}
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* xotira yopiq bo'lsa ham ilova ishlayveradi */ } }

export function App() {
  const [booted, setBooted] = useState(false)
  const [lang, setLangState] = useState<Lang>('uz')
  const [data, setData] = useState<Bootstrap | null>(null)
  const [failed, setFailed] = useState(false)
  const [me, setMe] = useState<Me | null>(null)
  const [car, setCarState] = useState<Car | null>(null)
  const [cart, setCart] = useState<Record<number, number>>({})
  const [tab, setTab] = useState<Tab>('shop')
  const [cat, setCat] = useState<Category | null>(null)
  const [stack, setStack] = useState<View[]>([])
  const [toastMsg, setToast] = useState<{ m: string; k: number } | null>(null)
  const [rev, setRev] = useState(0)
  const t = dict[lang]

  const fetchData = useCallback(() => {
    setFailed(false)
    api<Bootstrap>('bootstrap').then(setData, () => setFailed(true))
  }, [])
  const reloadMe = useCallback(() => { if (tg()) api<Me>('me').then(setMe, () => {}) }, [])

  useEffect(() => {
    initTelegram()
    const code = tg()?.initDataUnsafe.user?.language_code ?? navigator.language
    setLangState(load<Lang>('lang', code.startsWith('ru') ? 'ru' : code.startsWith('ky') ? 'ky' : 'uz'))
    setCarState(load('car', null))
    setCart(load('cart', {}))
    setBooted(true)
    fetchData()
    reloadMe()
    const w = tg()
    const theme = () => { if (w) document.documentElement.dataset.theme = w.colorScheme }
    w?.onEvent('themeChanged', theme)
    return () => w?.offEvent('themeChanged', theme)
  }, [fetchData, reloadMe])

  useEffect(() => { document.documentElement.lang = LANGS.find((l) => l.id === lang)!.html }, [lang])
  useEffect(() => { if (booted) save('cart', cart) }, [cart, booted])
  useEffect(() => {
    if (!toastMsg) return
    const h = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(h)
  }, [toastMsg])

  const canBack = stack.length > 0 || tab !== 'shop' || cat !== null
  const back = useCallback(() => {
    if (stack.length) setStack((s) => s.slice(0, -1))
    else if (tab !== 'shop') setTab('shop')
    else setCat(null)
  }, [stack.length, tab])
  const backRef = useRef(back)
  backRef.current = back
  useEffect(() => {
    const w = tg()
    if (!w?.isVersionAtLeast('6.1')) return
    const cb = () => backRef.current()
    w.BackButton.onClick(cb)
    return () => w.BackButton.offClick(cb)
  }, [])
  useEffect(() => {
    const w = tg()
    if (!w?.isVersionAtLeast('6.1')) return
    if (canBack) w.BackButton.show()
    else w.BackButton.hide()
  }, [canBack])

  const model = data?.cars.find((c) => c.id === car?.modelId)
  const ctx = useMemo<Ctx | null>(() => data && {
    t, lang, rev, me, reloadMe, cart,
    setLang: (l) => { setLangState(l); save('lang', l) },
    settings: data.settings,
    setSettings: (settings) => setData((d) => d && { ...d, settings }),
    cars: data.cars,
    setCars: (cars) => setData((d) => d && { ...d, cars }),
    car: model ? car : null,
    setCar: (c) => { setCarState(c); save('car', c); haptic.tap() },
    carName: model && car ? `${model.brand} ${model.model} ${car.year}` : '',
    setQty: (id, n) => {
      haptic.tap()
      setCart((c) => {
        const next = { ...c }
        if (n > 0) next[id] = Math.min(n, 99)
        else delete next[id]
        return next
      })
    },
    clearCart: () => setCart({}),
    push: (v) => setStack((s) => [...s, v]),
    pop: () => backRef.current(),
    replace: (v) => setStack((s) => [...s.slice(0, -1), v]),
    goTab: (x) => { setStack([]); setTab(x) },
    toast: (m) => setToast({ m, k: Date.now() }),
    errText: (e) => t.err[e instanceof ClientError ? e.code : 'other'] ?? t.err.other,
    bump: () => setRev((r) => r + 1),
  }, [data, t, lang, rev, me, reloadMe, cart, car, model])

  if (!ctx || !booted)
    return failed
      ? <main className="screen"><Empty title={t.loadFail} hint={t.loadFailHint} action={t.retry} onAction={fetchData} /></main>
      : <main className="screen boot" aria-busy><div className="sk w1" /><div className="sk w2" /><div className="sk w3" /><div className="skg">{[0, 1, 2, 3].map((i) => <div key={i} className="sk w4" />)}</div></main>

  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const tabs: [Tab, 'shop' | 'cart' | 'info' | 'gear', string][] = [['shop', 'shop', t.shop], ['cart', 'cart', t.cart], ['info', 'info', t.info]]
  if (me?.isAdmin) tabs.push(['admin', 'gear', t.admin])

  return (
    <AppCtx.Provider value={ctx}>
      <div className="root" inert={stack.length > 0}>
        <main className="screen tabbed" hidden={tab !== 'shop'}><Home cat={cat} setCat={setCat} /></main>
        {tab === 'cart' && <main className="screen tabbed"><Cart /></main>}
        {tab === 'info' && <main className="screen tabbed"><Info /></main>}
        {tab === 'admin' && me?.isAdmin && <main className="screen tabbed"><Admin /></main>}
        <nav className="tabs">
          {tabs.map(([k, icon, label]) => (
            <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => { haptic.tap(); if (k === 'shop' && tab === 'shop') setCat(null); setTab(k) }}>
              <span className="ti"><Icon n={icon} />{k === 'cart' && count > 0 && <em key={count}>{count}</em>}</span>
              {label}
            </button>
          ))}
        </nav>
      </div>
      {stack.map((v, i) => (
        <div key={i + v.t} className="screen over" inert={i < stack.length - 1}>
          {v.t === 'product' ? <ProductView p={v.p} />
            : v.t === 'car' ? <CarPicker />
            : v.t === 'checkout' ? <Checkout />
            : v.t === 'done' ? <Done o={v.o} />
            : <ProductEdit p={v.p} />}
        </div>
      ))}
      <div className="toasts" role="status">{toastMsg && <div key={toastMsg.k} className="toast">{toastMsg.m}</div>}</div>
    </AppCtx.Provider>
  )
}
