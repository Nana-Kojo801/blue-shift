/**
 * Browser capability flags. Safari on macOS 10.15 (Catalina) cannot decode WebP, so the
 * asset index swaps to JPEG/PNG copies when a one-pixel WebP fails to decode.
 * Optimistic: true until proven otherwise (the test finishes long before a painting loads).
 */
export const support = $state({ webp: true })

if (typeof Image !== 'undefined') {
  const img = new Image()
  img.onload = () => { support.webp = img.width > 0 }
  img.onerror = () => { support.webp = false }
  // Debug: localStorage['blueshift.nowebp'] = '1' forces the fallback path.
  if (typeof localStorage !== 'undefined' && localStorage.getItem('blueshift.nowebp')) img.src = 'data:image/webp;base64,AAAA'
  else img.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='
}
