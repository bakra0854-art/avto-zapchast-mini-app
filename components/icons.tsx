import type { Category } from '@/lib/types'

const P = {
  shop: 'M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5c0 1.4 1.2 2.5 2.7 2.5s2.6-1.1 2.6-2.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1.1 2.5 2.6 2.5S20 10.900 20 9.5M9.500 20v-4.500h5V20',
  cart: 'M3 4h2.200l2.300 11h10l2-8H6.200M9 20a1 1 0 1 0 0-.01M16.500 20a1 1 0 1 0 0-.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.500M12 7.600v.01',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400ZM9 19.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400Z',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.300 15.300 20 20',
  close: 'M6 6l12 12M18 6 6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  check: 'M5 12.500 10 17.500 19.500 7', trash: 'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13',
  car: 'M3.500 16.500v-4l2-1.500 2-4.500h9l2 4.500 2 1.500v4h-17ZM5.500 16.500V19M18.500 16.500V19M5.500 11h13M7 13.700h1.500M15.500 13.700H17',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', pin: 'M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  phone: 'M6 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3c0 1-.8 2-2 2C11 20 4 13 4 5.500c0-1.200 1-2 2-2Z',
  send: 'M20.500 4 3.500 11l6 2.200M20.500 4l-3 15.500-8-6.300M20.500 4l-11 9.200V19l3-3.300', camera: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400Z',
  warn: 'M12 4 2.800 19.500h18.400L12 4ZM12 10v4.500M12 17v.01', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2',
}
export function Icon({ n, size = 24 }: { n: keyof typeof P; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={P[n]} />
    </svg>
  )
}

/** Rasmsiz mahsulot va kategoriyalar uchun chizilgan detal. Ranglar CSS'dagi --a1..--a4 dan olinadi. */
const ART: Record<Category, React.ReactNode> = {
  engine: (
    <g transform="rotate(35 32 32)">
      <rect x="28.500" y="3" width="7" height="7" rx="2" className="a1" />
      <path d="M27 10h10l1.500 17h-13z" className="a3" />
      <path d="M26.500 15h11M26 20h12" className="ln" />
      <path d="M22 27h20l-2 9H24z" className="a1" />
      <rect x="26" y="36" width="12" height="13" className="a2" />
      <path d="M26 40h12M26 44h12" className="ln" />
      <rect x="30.500" y="49" width="3" height="5" className="a4" />
      <path d="M38 49v9h-8" className="st" />
    </g>
  ),
  brakes: (
    <>
      <circle cx="30" cy="33" r="24" className="a2" />
      <circle cx="30" cy="33" r="13" className="a3" />
      <circle cx="30" cy="33" r="5" className="a1" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a} 30 33)`}><circle cx="30" cy="14" r="1.600" className="a1" /><circle cx="34.500" cy="17.500" r="1.300" className="a1" /><circle cx="30" cy="24" r="1.300" className="a1" /></g>
      ))}
      <path d="M44 11c9 5 14 13 14 22s-3 14-8 18l-8-9c3-2 5-5 5-9s-2-8-6-11z" className="a4" />
    </>
  ),
  suspension: (
    <g transform="rotate(20 32 32)">
      <circle cx="32" cy="6" r="4" className="a1" />
      <rect x="30" y="9" width="4" height="22" className="a3" />
      <rect x="27" y="30" width="10" height="24" rx="2" className="a1" />
      <circle cx="32" cy="58" r="4" className="a1" />
      <rect x="21" y="11" width="22" height="4" rx="2" className="a2" />
      <path d="M22 18l20 4-20 5 20 5-20 5 20 5" className="spr" />
      <rect x="21" y="44" width="22" height="4" rx="2" className="a2" />
    </g>
  ),
  electric: (
    <>
      <rect x="13" y="11" width="9" height="7" rx="1.500" className="a4" />
      <rect x="42" y="11" width="9" height="7" rx="1.500" className="a1" />
      <rect x="6" y="17" width="52" height="9" rx="2" className="a1" />
      <path d="M8 26h48v25a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" className="a2" />
      <path d="M34 29 23 42h8l-2 9 12-14h-8z" className="a4" />
    </>
  ),
  filters: (
    <>
      <path d="M12 12h40v8H12z" className="a1" />
      <path d="M14 20h36v32a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" className="a4" />
      <path d="M20 24v28M26 24v28M32 24v28M38 24v28M44 24v28" className="lt" />
      <ellipse cx="32" cy="12" rx="20" ry="5" className="a2" />
      <ellipse cx="32" cy="12" rx="7" ry="2" className="a1" />
    </>
  ),
  oils: (
    <>
      <rect x="37" y="5" width="11" height="7" rx="1.500" className="a4" />
      <path fillRule="evenodd" d="M13 17l9-5h28a3 3 0 0 1 3 3v40a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V20zM20 20v10h5V18z" className="a1" />
      <rect x="19" y="35" width="27" height="17" rx="2" className="a3" />
      <path d="M32.500 37.500c3.500 4 5 6 5 8a5 5 0 0 1-10 0c0-2 1.500-4 5-8z" className="a4" />
    </>
  ),
  body: (
    <>
      <path d="M5 25c10-9 27-13 53-12-1 17-7 30-19 35-13 5-27 1-34-6z" className="a1" />
      <path d="M10 27c9-7 23-10 42-9.500-2 13-6 22-15 26-10 3.500-20 1-27-4z" className="a3" />
      <circle cx="37" cy="30" r="9.500" className="a2" />
      <circle cx="37" cy="30" r="5.500" className="a4" />
      <circle cx="20" cy="33" r="6" className="a2" />
      <circle cx="20" cy="33" r="3" className="a3" />
    </>
  ),
  tires: (
    <>
      <circle cx="32" cy="32" r="27" className="a1" />
      <circle cx="32" cy="32" r="17.500" className="a3" />
      {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a} 32 32)`} d="M29 30 27 16h10l-2 14z" className="a2" />)}
      <circle cx="32" cy="32" r="5" className="a4" />
      <circle cx="32" cy="32" r="22.500" className="tread" />
    </>
  ),
}
export function Art({ c }: { c: Category }) {
  return <svg viewBox="0 0 64 64" className="art" aria-hidden>{ART[c]}</svg>
}
