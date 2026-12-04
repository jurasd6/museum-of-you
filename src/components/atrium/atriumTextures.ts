import type { MuseumLayout } from '../../core/schema'

const INK = '#0E0E0D'
const MUTED = '#4A4742'
const BRASS = '#8A6A32'
const PAPER = '#F7F6F2'
const FONT_TITLE = '"Newsreader Variable", Newsreader, Georgia, serif'
const FONT_UI = '"Inter Variable", Inter, system-ui, sans-serif'
const FONT_MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace'

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth || !line) line = next
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1] ?? ''
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
  kept[maxLines - 1] = `${last}…`
  return kept
}

export function drawTitlePlate(
  ctx: CanvasRenderingContext2D,
  opts: { title: string; dateLabel: string; createdLabel: string },
): void {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  const pad = 48
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(36,36,34,0.18)'
  ctx.lineWidth = 4
  ctx.strokeRect(16, 16, w - 32, h - 32)
  ctx.fillStyle = BRASS
  ctx.fillRect(pad, 56, 96, 5)
  ctx.fillStyle = INK
  ctx.font = `600 64px ${FONT_TITLE}`
  wrap(ctx, opts.title, w - pad * 2, 2).forEach((line, i) => {
    ctx.fillText(line, pad, 140 + i * 70)
  })
  ctx.fillStyle = MUTED
  ctx.font = `500 28px ${FONT_UI}`
  ctx.fillText(opts.createdLabel, pad, h - 88)
  ctx.fillStyle = INK
  ctx.font = `600 36px ${FONT_MONO}`
  ctx.fillText(opts.dateLabel, pad, h - 42)
}

export function drawSignpost(
  ctx: CanvasRenderingContext2D,
  opts: { label: string; arrow: string },
): void {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  ctx.fillStyle = '#1A1917'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = PAPER
  ctx.font = `600 52px ${FONT_TITLE}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${opts.arrow}  ${opts.label}`, w / 2, h / 2)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
}

export function drawTopStat(
  ctx: CanvasRenderingContext2D,
  opts: { kindLabel: string; title: string; value: string; method: string },
): void {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  const pad = 40
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(36,36,34,0.16)'
  ctx.lineWidth = 3
  ctx.strokeRect(14, 14, w - 28, h - 28)
  ctx.fillStyle = BRASS
  ctx.font = `700 26px ${FONT_UI}`
  ctx.fillText(opts.kindLabel.toUpperCase(), pad, 52)
  ctx.fillRect(pad, 64, 72, 4)
  ctx.fillStyle = INK
  ctx.font = `600 40px ${FONT_TITLE}`
  wrap(ctx, opts.title, w - pad * 2, 2).forEach((line, i) => {
    ctx.fillText(line, pad, 120 + i * 46)
  })
  ctx.font = `700 48px ${FONT_MONO}`
  ctx.fillText(opts.value, pad, 240)
  ctx.fillStyle = MUTED
  ctx.font = `400 24px ${FONT_UI}`
  wrap(ctx, opts.method, w - pad * 2, 3).forEach((line, i) => {
    ctx.fillText(line, pad, 290 + i * 30)
  })
}

export function drawWallMap(
  ctx: CanvasRenderingContext2D,
  layout: MuseumLayout,
  opts: {
    title: string
    hereLabel: string
    roomLabel: (roomId: string) => string
    currentRoomId?: string | null
  },
): void {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  const pad = 36
  ctx.fillStyle = '#E8E4DC'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = INK
  ctx.font = `600 36px ${FONT_TITLE}`
  ctx.fillText(opts.title, pad, 48)

  const rooms =
    layout.map.rooms.length > 0
      ? layout.map.rooms
      : layout.rooms.map(r => ({ roomId: r.id, bounds: r.bounds }))
  if (rooms.length === 0) return

  let minX = Infinity
  let minZ = Infinity
  let maxX = -Infinity
  let maxZ = -Infinity
  for (const r of rooms) {
    minX = Math.min(minX, r.bounds.x)
    minZ = Math.min(minZ, r.bounds.z)
    maxX = Math.max(maxX, r.bounds.x + r.bounds.width)
    maxZ = Math.max(maxZ, r.bounds.z + r.bounds.depth)
  }
  const worldW = Math.max(1, maxX - minX)
  const worldH = Math.max(1, maxZ - minZ)
  const plotX = pad
  const plotY = 72
  const plotW = w - pad * 2
  const plotH = h - plotY - pad
  const scale = Math.min(plotW / worldW, plotH / worldH) * 0.9
  const ox = plotX + (plotW - worldW * scale) / 2
  const oy = plotY + (plotH - worldH * scale) / 2

  for (const r of rooms) {
    const x = ox + (r.bounds.x - minX) * scale
    const y = oy + (r.bounds.z - minZ) * scale
    const rw = Math.max(4, r.bounds.width * scale)
    const rh = Math.max(4, r.bounds.depth * scale)
    const here = r.roomId === (opts.currentRoomId ?? 'atrium')
    ctx.fillStyle = here ? 'rgba(36,36,34,0.22)' : 'rgba(36,36,34,0.08)'
    ctx.strokeStyle = here ? BRASS : 'rgba(36,36,34,0.45)'
    ctx.lineWidth = here ? 3 : 1.5
    ctx.fillRect(x, y, rw, rh)
    ctx.strokeRect(x, y, rw, rh)
    ctx.fillStyle = INK
    const label = opts.roomLabel(r.roomId)
    const fontPx = Math.max(14, Math.min(22, rw / Math.max(4, label.length * 0.45)))
    ctx.font = `600 ${fontPx}px ${FONT_UI}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x + rw / 2, y + rh / 2)
  }

  for (const passage of layout.map.passages) {
    const [px, pz] = passage.at
    const x = ox + (px - minX) * scale
    const y = oy + (pz - minZ) * scale
    ctx.fillStyle = BRASS
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = MUTED
  ctx.font = `500 18px ${FONT_UI}`
  ctx.fillText(opts.hereLabel, pad, h - 18)
}
