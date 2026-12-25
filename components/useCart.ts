'use client'
import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Product } from '@/lib/types'
import { useApp } from './ctx'

/** Savatda faqat id va soni saqlanadi; narx va mavjudlik har safar serverdan yangilanadi. */
export function useCartItems() {
  const { cart, setQty } = useApp()
  const [items, setItems] = useState<Product[] | null>(null)
  const [failed, setFailed] = useState(false)
  const ids = Object.keys(cart).join(',')

  const load = useCallback(() => {
    setFailed(false)
    if (!ids) return setItems([])
    api<{ items: Product[] }>(`products?ids=${ids}`).then((r) => {
      setItems(r.items)
      for (const id of ids.split(',').map(Number)) if (!r.items.some((p) => p.id === id)) setQty(id, 0)
    }, () => setFailed(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])
  useEffect(load, [load])

  const shown = items?.filter((p) => cart[p.id]) ?? null
  const subtotal = shown?.reduce((s, p) => s + (p.in_stock ? p.price * cart[p.id] : 0), 0) ?? 0
  return { items: shown, subtotal, failed, load }
}
