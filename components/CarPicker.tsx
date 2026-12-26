'use client'
import { useState } from 'react'
import { carKey } from '@/lib/translit'
import type { CarModel } from '@/lib/types'
import { useApp } from './ctx'
import { Icon } from './icons'
import { Header } from './ui'

export function CarPicker() {
  const { t, cars, setCar, pop } = useApp()
  const [query, setQuery] = useState('')
  const [model, setModel] = useState<CarModel | null>(null)
  const now = new Date().getFullYear()

  if (model) {
    const years: number[] = []
    for (let y = model.year_to ?? now; y >= model.year_from; y--) years.push(y)
    return (
      <>
        <Header title={t.pickYear} />
        <div className="pad">
          <button className="picked" onClick={() => setModel(null)}><b>{model.brand} {model.model}</b><span>{t.change}</span></button>
          <div className="years">{years.map((y) => <button key={y} onClick={() => { setCar({ modelId: model.id, year: y }); pop() }}>{y}</button>)}</div>
        </div>
      </>
    )
  }

  const s = carKey(query)
  const list = cars.filter((c) => carKey(`${c.brand} ${c.model}`).includes(s))
  const brands = [...new Set(list.map((c) => c.brand))]
  return (
    <>
      <Header title={t.pickCar} />
      <div className="sticky">
        <div className="search">
          <Icon n="search" size={20} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.findCar} aria-label={t.findCar} />
        </div>
      </div>
      <div className="pad">
        {!list.length && <p className="muted">{t.noCar}</p>}
        {brands.map((b) => (
          <section key={b}>
            <h2 className="sec in">{b}</h2>
            <div className="models">{list.filter((c) => c.brand === b).map((c) => <button key={c.id} onClick={() => setModel(c)}>{c.model}</button>)}</div>
          </section>
        ))}
      </div>
    </>
  )
}
