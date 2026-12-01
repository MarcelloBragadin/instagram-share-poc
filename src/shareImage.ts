import QRCode from 'qrcode'

// Story format recommended by Meta: 9:16, at least 720x1280.
const W = 1080
const H = 1920

/** Renders a 9:16 story image with title, link text and a QR code pointing to `url`. */
export async function renderShareImage(opts: {
  title: string
  subtitle: string
  url: string
  fileName: string
}): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#4f46e5')
  bg.addColorStop(0.55, '#c026d3')
  bg.addColorStop(1, '#f97316')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.font = '800 96px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
  wrapText(ctx, opts.title, W / 2, 420, W - 160, 110)
  ctx.font = '400 52px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
  ctx.globalAlpha = 0.9
  ctx.fillText(opts.subtitle, W / 2, 700)
  ctx.globalAlpha = 1

  // QR card
  const qrSize = 520
  const cardPad = 40
  const cardX = (W - qrSize) / 2 - cardPad
  const cardY = 900
  roundRect(ctx, cardX, cardY, qrSize + cardPad * 2, qrSize + cardPad * 2, 40)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  const qrCanvas = document.createElement('canvas')
  await QRCode.toCanvas(qrCanvas, opts.url, { width: qrSize, margin: 0, errorCorrectionLevel: 'M' })
  ctx.drawImage(qrCanvas, cardX + cardPad, cardY + cardPad, qrSize, qrSize)

  ctx.fillStyle = '#ffffff'
  ctx.font = '600 44px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
  ctx.fillText(displayUrl(opts.url), W / 2, cardY + qrSize + cardPad * 2 + 90)
  ctx.font = '400 36px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
  ctx.globalAlpha = 0.85
  ctx.fillText('Scan or tap the link sticker', W / 2, cardY + qrSize + cardPad * 2 + 150)
  ctx.globalAlpha = 1

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  )
  return new File([blob], opts.fileName, { type: 'image/png' })
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number) {
  const words = text.split(' ')
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y)
      line = word
      y += lineH
    } else {
      line = test
    }
  }
  ctx.fillText(line, x, y)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
