type Inset = { top: number; bottom: number }
export type WebApp = {
  initData: string
  initDataUnsafe: { user?: { first_name?: string; last_name?: string; language_code?: string } }
  colorScheme: 'light' | 'dark'
  safeAreaInset?: Inset
  ready(): void
  expand(): void
  isVersionAtLeast(v: string): boolean
  disableVerticalSwipes?(): void
  setHeaderColor?(c: string): void
  setBackgroundColor?(c: string): void
  setBottomBarColor?(c: string): void
  onEvent(e: string, cb: () => void): void
  offEvent(e: string, cb: () => void): void
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void }
  HapticFeedback: { impactOccurred(s: string): void; notificationOccurred(s: string): void; selectionChanged(): void }
  requestContact?(cb: (ok: boolean, r?: { responseUnsafe?: { contact?: { phone_number?: string } } }) => void): void
  showConfirm(msg: string, cb: (ok: boolean) => void): void
  openTelegramLink(url: string): void
  LocationManager?: {
    isInited: boolean
    isLocationAvailable: boolean
    init(cb: () => void): void
    getLocation(cb: (l: { latitude: number; longitude: number } | null) => void): void
  }
}

declare global {
  interface Window { Telegram?: { WebApp?: WebApp } }
}

/** Telegram skripti oddiy brauzerda ham yuklanadi; initData bo'lsagina haqiqatan Telegram ichidamiz. */
export const tg = () => (typeof window !== 'undefined' && window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null)
const since = (v: string) => { const t = tg(); return t?.isVersionAtLeast(v) ? t : null }

export const haptic = {
  tap: () => since('6.1')?.HapticFeedback.impactOccurred('light'),
  ok: () => since('6.1')?.HapticFeedback.notificationOccurred('success'),
  fail: () => since('6.1')?.HapticFeedback.notificationOccurred('error'),
}

export function initTelegram() {
  const t = tg()
  if (!t) return
  t.ready()
  t.expand()
  if (t.isVersionAtLeast('7.7')) t.disableVerticalSwipes?.()
  if (t.isVersionAtLeast('6.1')) { t.setHeaderColor?.('secondary_bg_color'); t.setBackgroundColor?.('secondary_bg_color') }
  if (t.isVersionAtLeast('7.10')) t.setBottomBarColor?.('bottom_bar_bg_color')
}

export function confirmAsk(msg: string): Promise<boolean> {
  const t = since('6.2')
  return t ? new Promise((r) => t.showConfirm(msg, r)) : Promise.resolve(window.confirm(msg))
}

export function requestPhone(): Promise<string | null> {
  const t = since('6.9')
  return new Promise((r) => {
    if (!t?.requestContact) return r(null)
    t.requestContact((ok, res) => r((ok && res?.responseUnsafe?.contact?.phone_number) || null))
  })
}

function browserLocation(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((r) => {
    if (!navigator.geolocation) return r(null)
    navigator.geolocation.getCurrentPosition(
      (p) => r({ lat: p.coords.latitude, lng: p.coords.longitude }), () => r(null), { enableHighAccuracy: true, timeout: 12000 })
  })
}
export function requestLocation(): Promise<{ lat: number; lng: number } | null> {
  const m = since('8.0')?.LocationManager
  if (!m) return browserLocation()
  return new Promise((r) => {
    const get = () => {
      if (!m.isLocationAvailable) return browserLocation().then(r)
      m.getLocation((l) => r(l ? { lat: l.latitude, lng: l.longitude } : null))
    }
    if (m.isInited) get()
    else m.init(get)
  })
}
