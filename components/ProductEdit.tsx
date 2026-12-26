'use client'
import { useState } from 'react'
import { api, shrink } from '@/lib/api'
import { CAT_NAMES } from '@/lib/i18n'
import { confirmAsk, haptic } from '@/lib/tg'
import { CATEGORIES, type Fit, type Product } from '@/lib/types'
import { adminErr } from './Admin'
import { useApp } from './ctx'
import { Icon } from './icons'
import { Field, Header } from './ui'

const yr = (s: string) => (s.trim() ? Number(s) : null)

export function ProductEdit({ p }: { p: Product | null }) {
  const { cars, pop, bump, toast } = useApp()
  const [f, setF] = useState({
    category: p?.category ?? CATEGORIES[0], name_uz: p?.name_uz ?? '', name_ru: p?.name_ru ?? '', name_ky: p?.name_ky ?? '',
    desc_uz: p && !p.is_sample ? p.desc_uz : '', desc_ru: p && !p.is_sample ? p.desc_ru : '', desc_ky: p && !p.is_sample ? p.desc_ky : '',
    maker: p?.maker ?? '', sku: p && !p.is_sample ? p.sku : '', price: p ? String(p.price) : '',
    in_stock: p?.in_stock ?? true, universal: p?.universal ?? false,
  })
  const [images, setImages] = useState(p?.images ?? [])
  const [fits, setFits] = useState<{ model_id: number; from: string; to: string }[]>(
    p?.fits.map((x: Fit) => ({ model_id: x.model_id, from: x.year_from ? String(x.year_from) : '', to: x.year_to ? String(x.year_to) : '' })) ?? [])
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((o) => ({ ...o, [k]: e.target.value }))
  const fit = (id: number, k: 'from' | 'to', v: string) => setFits((l) => l.map((x) => (x.model_id === id ? { ...x, [k]: v } : x)))

  async function addPhotos(files: File[]) {
    setBusy('photo')
    try {
      for (const file of files.slice(0, 4 - images.length)) {
        const { id } = await api<{ id: string }>('admin/images', { file: await shrink(file) })
        setImages((l) => [...l, id])
      }
    } catch (e) { toast(adminErr(e)) }
    setBusy('')
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr(''); setBusy('save')
    try {
      await api(p ? `admin/products/${p.id}` : 'admin/products', { method: p ? 'PUT' : 'POST', json: {
        ...f, price: Number(f.price.replace(/\s/g, '')), images,
        fits: fits.map((x) => ({ model_id: x.model_id, year_from: yr(x.from), year_to: yr(x.to) })),
      } })
      haptic.ok(); toast('Сақланди'); bump(); pop()
    } catch (x) { haptic.fail(); setErr(adminErr(x)); setBusy('') }
  }
  async function del() {
    if (!p || !(await confirmAsk(`«${p.name_uz}» ўчирилсинми?`))) return
    try { await api(`admin/products/${p.id}`, { method: 'DELETE' }); toast("Ўчирилди"); bump(); pop() } catch (x) { toast(adminErr(x)) }
  }

  return (
    <form onSubmit={submit}>
      <Header title={p ? 'Таҳрирлаш' : 'Янги маҳсулот'}>
        {p && <button type="button" className="ib bad" onClick={del} aria-label="Маҳсулотни ўчириш"><Icon n="trash" /></button>}
      </Header>
      <div className="pad form">
        <h2>Расмлар <small>(4 тагача, биринчиси асосий)</small></h2>
        <div className="shots">
          {images.map((id, i) => <div key={id}><img src={`/api/img/${id}`} alt={`${i + 1}-расм`} /><button type="button" onClick={() => setImages((l) => l.filter((x) => x !== id))} aria-label={`${i + 1}-расмни олиб ташлаш`}><Icon n="close" size={16} /></button></div>)}
          {images.length < 4 && (
            <label aria-label="Расм қўшиш">{busy === 'photo' ? <small>Юкланмоқда…</small> : <Icon n="camera" size={28} />}
              <input type="file" accept="image/*" multiple className="vh" disabled={!!busy} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ''; if (l.length) addPhotos(l) }} />
            </label>
          )}
        </div>

        <Field label="Номи (ўзбекча)" maxLength={150} value={f.name_uz} onChange={set('name_uz')} />
        <Field label="Номи (русча)" hint="бўш бўлса, ўзбекчаси чиқади" maxLength={150} value={f.name_ru} onChange={set('name_ru')} />
        <Field label="Номи (қирғизча)" hint="бўш бўлса, ўзбекчаси чиқади" maxLength={150} value={f.name_ky} onChange={set('name_ky')} />
        <Field label="Нархи, сом" inputMode="numeric" maxLength={15} placeholder="1500" value={f.price} onChange={set('price')} />
        <Field label="Категория">{(id) => (
          <select id={id} value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c} value={c}>{CAT_NAMES[c].uz}</option>)}</select>
        )}</Field>
        <div className="two"><Field label="Ишлаб чиқарувчи" maxLength={80} value={f.maker} onChange={set('maker')} /><Field label="Артикул" maxLength={80} value={f.sku} onChange={set('sku')} /></div>
        <label className="sw"><span>Сотувда бор</span><input type="checkbox" role="switch" checked={f.in_stock} onChange={(e) => setF((o) => ({ ...o, in_stock: e.target.checked }))} /></label>

        <h2>Қайси машиналарга мос</h2>
        <label className="sw"><span>Барча машиналарга мос</span><input type="checkbox" role="switch" checked={f.universal} onChange={(e) => setF((o) => ({ ...o, universal: e.target.checked }))} /></label>
        {!f.universal && (
          <>
            {fits.map((x) => {
              const c = cars.find((m) => m.id === x.model_id)
              return c && (
                <div key={x.model_id} className="fitrow">
                  <b>{c.brand} {c.model}</b>
                  <input inputMode="numeric" maxLength={4} placeholder={String(c.year_from)} aria-label={`${c.model}: қайси йилдан`} value={x.from} onChange={(e) => fit(x.model_id, 'from', e.target.value)} />
                  <span>–</span>
                  <input inputMode="numeric" maxLength={4} placeholder={c.year_to ? String(c.year_to) : 'ҳозир'} aria-label={`${c.model}: қайси йилгача`} value={x.to} onChange={(e) => fit(x.model_id, 'to', e.target.value)} />
                  <button type="button" className="ib" onClick={() => setFits((l) => l.filter((y) => y.model_id !== x.model_id))} aria-label={`${c.model} ни олиб ташлаш`}><Icon n="close" size={18} /></button>
                </div>
              )
            })}
            <Field label="Машина қўшиш" hint="йиллар бўш қолса, барча йиллар">{(id) => (
              <select id={id} value="" onChange={(e) => { const v = Number(e.target.value); if (v) setFits((l) => [...l, { model_id: v, from: '', to: '' }]) }}>
                <option value="">Танланг</option>
                {cars.filter((c) => !fits.some((x) => x.model_id === c.id)).map((c) => <option key={c.id} value={c.id}>{c.brand} {c.model}</option>)}
              </select>
            )}</Field>
          </>
        )}

        <h2>Тавсиф <small>(ихтиёрий)</small></h2>
        <Field label="Ўзбекча">{(id) => <textarea id={id} rows={3} maxLength={2000} value={f.desc_uz} onChange={set('desc_uz')} />}</Field>
        <Field label="Русча">{(id) => <textarea id={id} rows={3} maxLength={2000} value={f.desc_ru} onChange={set('desc_ru')} />}</Field>
        <Field label="Қирғизча">{(id) => <textarea id={id} rows={3} maxLength={2000} value={f.desc_ky} onChange={set('desc_ky')} />}</Field>
      </div>
      {err && <p className="alert" role="alert">{err}</p>}
      <footer className="foot"><button className="btn" disabled={!!busy}>{busy === 'save' ? 'Сақланмоқда…' : 'Сақлаш'}</button></footer>
    </form>
  )
}
