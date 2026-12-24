// Browser side of the photo scan. The Gemini key is never here; see server/scan.js.

const MAX_SIDE = 896 // enough to recognise food, and quick to send on mobile data

const fail = (code) => Object.assign(new Error(code), { code })

// Redrawing the photo makes it small and drops hidden data such as GPS location.
export async function shrinkPhoto(file) {
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { throw fail('bad_photo') }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}

export async function scanPhoto(dataUrl, signal) {
  let res, body
  try {
    res = await fetch('/api/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataUrl.split(',')[1] }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(25_000)]),
    })
    body = await res.json()
  } catch (e) {
    throw fail(e.name === 'TimeoutError' ? 'timeout' : 'offline')
  }
  if (!res.ok) throw fail(body.error)
  return body
}

export async function isLive() {
  try {
    const res = await fetch('/api/scan', { signal: AbortSignal.timeout(5000) })
    return (await res.json()).live === true
  } catch {
    return false // opened as a plain file, or no server
  }
}
