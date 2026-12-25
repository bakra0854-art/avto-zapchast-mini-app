import { ApiError } from './http'

const MAX = 3 * 1024 * 1024

/** So'rov tanasidagi rasmni o'qiydi; turini sarlavhadan emas, baytlardan aniqlaydi. */
export async function readImage(req: Request) {
  if (Number(req.headers.get('content-length') ?? 0) > MAX) throw new ApiError(413, 'image_too_big')
  const data = Buffer.from(await req.arrayBuffer())
  if (data.length > MAX) throw new ApiError(413, 'image_too_big')
  const mime =
    data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff ? 'image/jpeg'
    : data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'image/png'
    : data.subarray(0, 4).toString('latin1') === 'RIFF' && data.subarray(8, 12).toString('latin1') === 'WEBP' ? 'image/webp'
    : null
  if (!mime) throw new ApiError(400, 'bad_image')
  return { data, mime }
}
