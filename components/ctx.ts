'use client'
import { createContext, useContext } from 'react'
import type { Dict } from '@/lib/i18n'
import type { CarModel, Lang, Me, PlacedOrder, Product, Settings } from '@/lib/types'

export type Car = { modelId: number; year: number }
export type View =
  | { t: 'product'; p: Product }
  | { t: 'car' }
  | { t: 'checkout' }
  | { t: 'done'; o: PlacedOrder }
  | { t: 'edit'; p: Product | null }
export type Tab = 'shop' | 'cart' | 'info' | 'admin'

export type Ctx = {
  t: Dict
  lang: Lang
  setLang(l: Lang): void
  settings: Settings
  setSettings(s: Settings): void
  cars: CarModel[]
  setCars(c: CarModel[]): void
  car: Car | null
  setCar(c: Car | null): void
  carName: string
  cart: Record<number, number>
  setQty(id: number, n: number): void
  clearCart(): void
  me: Me | null
  reloadMe(): void
  push(v: View): void
  pop(): void
  replace(v: View): void
  goTab(t: Tab): void
  toast(msg: string): void
  errText(e: unknown): string
  /** Admin mahsulotni o'zgartirganda oshadi, ro'yxatlar qayta yuklanadi */
  rev: number
  bump(): void
}
export const AppCtx = createContext<Ctx>(null as never)
export const useApp = () => useContext(AppCtx)
export const pname = (p: Pick<Product, 'name_uz' | 'name_ru' | 'name_ky'>, l: Lang) => p[`name_${l}`] || p.name_uz
