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
