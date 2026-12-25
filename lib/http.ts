export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code)
  }
}

export function route<C>(fn: (req: Request, ctx: C) => Promise<unknown>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      const r = await fn(req, ctx)
      return r instanceof Response ? r : Response.json(r ?? { ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    } catch (e) {
      if (e instanceof ApiError) return Response.json({ error: e.code }, { status: e.status })
      console.error(new URL(req.url).pathname, e)
      return Response.json({ error: 'server' }, { status: 500 })
    }
  }
}

export type IdCtx = { params: Promise<{ id: string }> }
export async function intId(ctx: IdCtx) {
  const id = Number((await ctx.params).id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new ApiError(404, 'not_found')
  return id
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function body(req: Request): Promise<Record<string, unknown>> {
  const b = await req.json().catch(() => null)
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new ApiError(400, 'bad_request')
  return b
}

export function str(v: unknown, max: number, field?: string) {
  const s = typeof v === 'string' ? v.trim() : ''
  if (field && !s) throw new ApiError(400, `required_${field}`)
  if (s.length > max) throw new ApiError(400, `too_long${field ? `_${field}` : ''}`)
  return s
}

export function int(v: unknown, min: number, max: number, field: string) {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw new ApiError(400, `invalid_${field}`)
  return v
}
export const optInt = (v: unknown, min: number, max: number, field: string) =>
  v === null || v === undefined ? null : int(v, min, max, field)
