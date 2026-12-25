import { tg } from './tg'

export class ClientError extends Error {
  constructor(public code: string) { super(code) }
}

export async function api<T = unknown>(path: string, opt: { method?: string; json?: unknown; file?: Blob; signal?: AbortSignal; blob?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  const t = tg()
  if (t) headers.Authorization = `tma ${t.initData}`
  if (opt.json !== undefined) headers['Content-Type'] = 'application/json'
  if (opt.file) headers['Content-Type'] = opt.file.type
  let r: Response
  try {
    r = await fetch(`/api/${path}`, {
      method: opt.method ?? (opt.json !== undefined || opt.file ? 'POST' : 'GET'), headers,
      body: opt.file ?? (opt.json !== undefined ? JSON.stringify(opt.json) : undefined), signal: opt.signal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ClientError('network')
  }
  if (!r.ok) throw new ClientError(((await r.json().catch(() => null)) as { error?: string } | null)?.error ?? 'other')
  return (opt.blob ? r.blob() : r.json()) as Promise<T>
}

/** Telefon rasmlari 3-10 MB bo'ladi, yuborishdan oldin kichraytiramiz. */
export async function shrink(file: File, max = 1280): Promise<Blob> {
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) throw new ClientError('bad_image')
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.82))
  if (!out) throw new ClientError('bad_image')
  return out
}
