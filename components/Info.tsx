'use client'
import { LANGS } from '@/lib/i18n'
import { tg } from '@/lib/tg'
import { useApp } from './ctx'
import { Icon } from './icons'

export function Info() {
  const { t, settings: s, lang, setLang } = useApp()
  const url = `https://t.me/${s.telegram}`
  return (
    <>
      <header className="top"><h1>{s.shop_name}</h1></header>
      <div className="list">
        {s.phone && <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}><Icon n="phone" /><span><b>{t.callUs}</b><small>{s.phone}</small></span><Icon n="next" size={18} /></a>}
        {s.telegram && <a href={url} target="_blank" rel="noreferrer" onClick={(e) => { const w = tg(); if (w) { e.preventDefault(); w.openTelegramLink(url) } }}><Icon n="send" /><span><b>{t.writeUs}</b><small>@{s.telegram}</small></span><Icon n="next" size={18} /></a>}
        {s.city && <div><Icon n="pin" /><span><b>{t.city}</b><small>{s.city}</small></span></div>}
        {s.hours && <div><Icon n="clock" /><span><b>{t.hours}</b><small>{s.hours}</small></span></div>}
        {!(s.phone || s.telegram || s.city || s.hours) && <div><Icon n="info" /><span>{t.noInfo}</span></div>}
      </div>
      <h2 className="sec">{t.language}</h2>
      <div className="radios inset" role="radiogroup" aria-label={t.language}>
        {LANGS.map((l) => (
          <label key={l.id}><input type="radio" name="lang" checked={lang === l.id} onChange={() => setLang(l.id)} /><span><b lang={l.html}>{l.name}</b></span></label>
        ))}
      </div>
    </>
  )
}
