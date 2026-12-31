import { SaveFormat, manipulateAsync } from 'expo-image-manipulator'

// Reads a local file (a picture, clip or document the member picked) as raw bytes for upload.
//
// Why not a Blob: on a phone the Blob that fetch() gives back is labelled "text/plain", and
// Supabase storage sends a Blob as a form part with that label, so the upload is refused with
// "mime type text/plain is not supported". Raw bytes (an ArrayBuffer) are sent with the
// contentType we pass, so the label is always right.
export async function readFileBody(uri) {
  const res = await fetch(uri)
  const buffer = await res.arrayBuffer()
  return { buffer, size: buffer.byteLength, type: res.headers?.get?.('content-type') || '' }
}

const WEB_SAFE = ['image/jpeg', 'image/png', 'image/webp']
const PICTURE_MAX_WIDTH = 2000

// Reads a picture someone picked, ready to upload. iPhone photos are HEIC, which most Android
// phones and browsers cannot show, so anything that is not a JPG, PNG or WebP becomes a JPEG.
// Pictures wider than 2000 are shrunk too, so a full size camera photo is not refused.
export async function readPictureBody(asset) {
  const mime = String(asset?.mimeType || '').toLowerCase()
  const wide = (asset?.width || 0) > PICTURE_MAX_WIDTH
  const png = mime === 'image/png' // keep a logo's see through background
  if (WEB_SAFE.includes(mime) && !wide) {
    const body = await readFileBody(asset.uri)
    return { ...body, type: mime }
  }
  const done = await manipulateAsync(
    asset.uri,
    wide ? [{ resize: { width: PICTURE_MAX_WIDTH } }] : [],
    { compress: 0.85, format: png ? SaveFormat.PNG : SaveFormat.JPEG },
  )
  const body = await readFileBody(done.uri)
  return { ...body, type: png ? 'image/png' : 'image/jpeg' }
}
