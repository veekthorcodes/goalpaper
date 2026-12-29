import { DEVICES } from './devices'
import { ARRANGED, arrangedLayout, bottomLayout, listLayout, posterLayout, scatterLayout, type Area, type Measure } from './layout'
import { fontById } from './fonts'
import { styleById, type Style } from './styles'
import { displayText } from './text'
import type { DeviceId, Placement, WallpaperSpec } from './types'

/** Where goals may be placed on a device: clear of the clock and the bottom buttons. */
export function safeArea(device: DeviceId, w: number, h: number): Area {
  const d = DEVICES[device]
  const side = w * 0.06
  return { x: side, y: h * d.safeTop, width: w - side * 2, height: h * (1 - d.safeTop - d.safeBottom) }
}

/** What is written before each goal, for styles that number or mark them. */
function prefixFor(kind: Style['prefix'], i: number): string {
  if (kind === 'number') return `${String(i + 1).padStart(2, '0')}  `
  if (kind === 'prompt') return '> '
  if (kind === 'box') return '[ ]  '
  return ''
}

/** Room kept at the top of the safe area for the small heading, when there is one. */
const headingSize = (area: Area) => Math.min(area.width, area.height * 0.75) * 0.05

/** Works out where every goal goes. Pure: same input, same output. */
export function place(spec: WallpaperSpec, device: DeviceId, w: number, h: number, measure: Measure): Placement[] {
  const style = styleById(spec.styleId)
  const texts = spec.goals
    .map((g) => displayText(g, spec.privacy))
    .filter(Boolean)
    .map((t, i) => prefixFor(style.prefix, i) + (style.uppercase ? t.toUpperCase() : t))
  let area = safeArea(device, w, h)
  if (spec.title?.trim()) {
    const gap = headingSize(area) * 3.2
    area = { ...area, y: area.y + gap, height: area.height - gap }
  }
  if (spec.layout === 'scatter') return scatterLayout(texts, area, measure, spec.seed)
  if (spec.layout === 'poster') return posterLayout(texts, area, measure, style.uppercase)
  if (spec.layout === 'bottom') return bottomLayout(texts, area, measure, style.uppercase)
  if (spec.layout in ARRANGED) return arrangedLayout(spec.layout as keyof typeof ARRANGED, texts, area, measure)
  return listLayout(texts, area, measure, style.listAlign)
}

/** Where the photo is drawn so it always covers the screen, zoomed and shifted to the part the user chose. */
export function photoRect(pw: number, ph: number, w: number, h: number, crop: { zoom?: number; x?: number; y?: number }) {
  const scale = Math.max(w / pw, h / ph) * Math.max(1, crop.zoom ?? 1)
  const width = pw * scale
  const height = ph * scale
  const clamp = (v: number | undefined) => Math.min(1, Math.max(0, v ?? 0.5))
  return { x: (w - width) * clamp(crop.x), y: (h - height) * clamp(crop.y), width, height }
}

let grainTile: HTMLCanvasElement | undefined
/** A small square of random specks, tiled over the wallpaper as film grain. Made once. */
function grain(): HTMLCanvasElement | undefined {
  if (grainTile || typeof document === 'undefined') return grainTile
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  if (!g) return undefined
  const img = g.createImageData(size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() < 0.5 ? 0 : 255
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = Math.random() * 255
  }
  g.putImageData(img, 0, 0)
  return (grainTile = c)
}

function finish(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, vignette: boolean) {
  const tile = amount > 0 ? grain() : undefined
  const pattern = tile ? ctx.createPattern(tile, 'repeat') : null
  if (pattern) {
    ctx.save()
    ctx.globalAlpha = amount
    // Scale the specks with the canvas so the grain looks the same on every screen size.
    const k = Math.max(1, Math.round(w / 700))
    ctx.scale(k, k)
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, w / k, h / k)
    ctx.restore()
  }
  if (vignette) {
    const r = Math.hypot(w, h) / 2
    const v = ctx.createRadialGradient(w / 2, h / 2, r * 0.45, w / 2, h / 2, r)
    v.addColorStop(0, 'rgba(0,0,0,0)')
    v.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = v
    ctx.fillRect(0, 0, w, h)
  }
}

/** Draws the whole wallpaper onto a canvas of any size. */
export function render(ctx: CanvasRenderingContext2D, spec: WallpaperSpec, device: DeviceId, w: number, h: number, photo?: CanvasImageSource & { width: number; height: number }): Placement[] {
  const style = styleById(spec.styleId)
  const onPhoto = Boolean(photo && spec.photo)
  ctx.save()
  ctx.clearRect(0, 0, w, h)
  if (photo && spec.photo) {
    // Cover the canvas with the photo, tint it with the chosen colour, then darken the top and bottom
    // the way a film poster does, so the words read clearly without flattening the whole picture.
    const c = photoRect(photo.width, photo.height, w, h, spec.photo)
    ctx.drawImage(photo, c.x, c.y, c.width, c.height)
    ctx.globalAlpha = spec.photo.dim
    ctx.fillStyle = spec.backgroundColor ?? '#000000'
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1
    const shade = ctx.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, 'rgba(0,0,0,0.45)')
    shade.addColorStop(0.28, 'rgba(0,0,0,0.05)')
    shade.addColorStop(0.5, 'rgba(0,0,0,0.15)')
    shade.addColorStop(1, 'rgba(0,0,0,0.7)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    finish(ctx, w, h, 0.08, true)
  } else {
    style.background(ctx, w, h, spec.backgroundColor ?? style.base, Boolean(spec.backgroundColor))
    finish(ctx, w, h, style.grain ?? 0, Boolean(style.vignette))
  }
  const chosen = fontById(spec.fontId)
  const font = (size: number) => `${chosen?.weight ?? style.weight} ${size}px ${chosen?.family ?? style.font}`
  const measure: Measure = (text, size) => {
    ctx.font = font(size)
    return ctx.measureText(text).width
  }
  const pick = (raw: string) => (raw === 'accent' ? spec.accent : raw)
  // On a photo, dark inks would vanish, so words turn white unless the user picked a colour.
  const dark = (hex: string) => /^#[0-9a-f]{6}$/i.test(hex) && parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11 < 110
  const treatment = style.treatment ?? 'plain'
  const detail = onPhoto ? 'rgba(255,255,255,0.75)' : pick(style.detail ?? style.colors[0]!)

  // The small heading: spaced capitals with a short rule under it.
  const area0 = safeArea(device, w, h)
  const title = spec.title?.trim()
  if (title) {
    const size = Math.min(area0.width, area0.height * 0.75) * 0.05
    const spaced = [...title.toUpperCase()].join('\u200a\u200a')
    ctx.save()
    ctx.font = `600 ${size}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillStyle = detail
    const tw = ctx.measureText(spaced).width
    const x = style.listAlign === 'left' ? area0.x : area0.x + (area0.width - tw) / 2
    ctx.textAlign = 'left'
    ctx.fillText(spaced, x, area0.y + size * 0.6)
    ctx.fillRect(style.listAlign === 'left' ? x : area0.x + area0.width / 2 - size * 1.5, area0.y + size * 1.7, size * 3, Math.max(2, size * 0.09))
    ctx.restore()
  }

  const placements = place(spec, device, w, h, measure)
  for (const p of placements) {
    const index = p.colorIndex
    let color = spec.textColor ?? pick(style.colors[index % style.colors.length]!)
    if (onPhoto && !spec.textColor && dark(color) && treatment !== 'highlight') color = '#ffffff'
    const prefix = prefixFor(style.prefix, index)
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate((p.rotation * Math.PI) / 180)
    ctx.font = font(p.size)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    const tw = ctx.measureText(p.text).width
    const x0 = p.align === 'left' ? 0 : -tw / 2
    const size = p.size
    // The marker before the goal is drawn in the detail colour, the goal itself in its own.
    const draw = (paint: (text: string, x: number) => void, markerToo = true) => {
      if (!prefix) return paint(p.text, x0)
      const pw = ctx.measureText(prefix).width
      if (markerToo) paint(prefix, x0)
      paint(p.text.slice(prefix.length), x0 + pw)
    }
    const fillAll = (c: string, dx = 0, dy = 0) => {
      ctx.fillStyle = c
      draw((t, x) => ctx.fillText(t, x + dx, dy))
    }
    const fillSplit = (c: string) => {
      if (prefix) {
        ctx.fillStyle = detail
        ctx.fillText(prefix, x0, 0)
      }
      ctx.fillStyle = c
      draw((t, x) => ctx.fillText(t, x, 0), false)
    }

    if (treatment === 'highlight' && style.highlight) {
      const pad = size * 0.2
      ctx.fillStyle = style.highlight.fills[index % style.highlight.fills.length]!
      ctx.fillRect(x0 - pad, -size * 0.62, tw + pad * 2, size * 1.24)
      fillAll(spec.textColor ?? style.highlight.ink)
    } else if (treatment === 'outline' && index % 2 === 1) {
      ctx.strokeStyle = color
      ctx.lineWidth = Math.max(2, size * 0.03)
      draw((t, x) => ctx.strokeText(t, x, 0))
    } else if (treatment === 'glow') {
      ctx.shadowColor = color
      ctx.shadowBlur = size * 0.55
      fillAll(color)
      fillAll(color)
      ctx.shadowBlur = size * 0.12
      // A pale core, like the tube itself.
      ctx.globalAlpha = 0.7
      fillAll('#ffffff')
    } else if (treatment === 'comic') {
      fillAll('#000000', size * 0.07, size * 0.07)
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = size * 0.14
      draw((t, x) => ctx.strokeText(t, x, 0))
      fillAll(color)
    } else if (treatment === 'stacked') {
      const step = Math.max(1, size * 0.012)
      for (let k = 7; k >= 1; k--) fillAll(style.shadow ?? '#000000', k * step, k * step)
      fillAll(color)
    } else {
      if (onPhoto) {
        ctx.shadowColor = 'rgba(0,0,0,0.55)'
        ctx.shadowBlur = size * 0.3
      }
      fillSplit(color)
      ctx.shadowBlur = 0
      if (treatment === 'ruled') {
        ctx.globalAlpha = 0.55
        ctx.fillStyle = detail
        ctx.fillRect(x0, size * 0.74, tw, Math.max(2, size * 0.035))
      }
    }
    ctx.restore()
  }
  ctx.restore()
  return placements
}
