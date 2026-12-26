export type Lang = 'uz' | 'ru' | 'ky'
export const CATEGORIES = ['engine', 'brakes', 'suspension', 'electric', 'filters', 'oils', 'body', 'tires'] as const
export type Category = (typeof CATEGORIES)[number]

export type CarModel = { id: number; brand: string; model: string; year_from: number; year_to: number | null }
export type Fit = { model_id: number; year_from: number | null; year_to: number | null }
export type Product = {
  id: number
  category: Category
  name_uz: string
  name_ru: string
  name_ky: string
  desc_uz: string
  desc_ru: string
  desc_ky: string
  maker: string
  sku: string
  price: number
  in_stock: boolean
  universal: boolean
  images: string[]
  is_sample: boolean
  fits: Fit[]
}
export type Settings = {
  shop_name: string
  phone: string
  telegram: string
  city: string
  hours: string
  card_number: string
  card_holder: string
  delivery_price: number | null
}
export type Bootstrap = { settings: Settings; cars: CarModel[] }
export type Payment = 'cash' | 'card'
export type OrderStatus = 'new' | 'accepted' | 'done' | 'cancelled'
export type OrderItem = { id: number; name: string; sku: string; price: number; qty: number }
export type Order = {
  id: number
  created_at: string
  username: string
  customer_name: string
  phone: string
  address: string
  lat: number | null
  lng: number | null
  comment: string
  car: string
  payment: Payment
  items: OrderItem[]
  subtotal: number
  delivery: number | null
  total: number
  status: OrderStatus
  has_receipt: boolean
}
export type PlacedOrder = { id: number; total: number; delivery: number | null; payment: Payment }
export type Me = { isAdmin: boolean; awaitingReceipt: PlacedOrder[] }

/** true = mos, false = mos emas, null = mashina tanlanmagan */
export function fitsCar(p: Pick<Product, 'universal' | 'fits'>, car: { modelId: number; year: number } | null) {
  if (p.universal) return true
  if (!car) return null
  return p.fits.some(
    (f) =>
      f.model_id === car.modelId &&
      (f.year_from === null || f.year_from <= car.year) &&
      (f.year_to === null || f.year_to >= car.year),
  )
}
