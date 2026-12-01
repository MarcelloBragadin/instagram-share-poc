type NavigatorUAData = { mobile?: boolean; platform?: string }

export function isMobileDevice(): boolean {
  const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData
  if (uaData && typeof uaData.mobile === 'boolean' && uaData.mobile) return true
  const ua = navigator.userAgent
  if (/Android|iPhone|iPod|iPad|Mobile/i.test(ua)) return true
  // iPadOS reports itself as a Mac; detect via touch support.
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true
  return false
}

export function canShareFile(file: File | null): boolean {
  if (!file || typeof navigator.canShare !== 'function') return false
  try {
    return navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
