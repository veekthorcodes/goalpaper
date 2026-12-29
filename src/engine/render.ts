import { DEVICES } from './devices'
import { ARRANGED, arrangedLayout, listLayout, scatterLayout, type Area, type Measure } from './layout'
import { fontById } from './fonts'
import { styleById } from './styles'
import { displayText } from './text'
import type { DeviceId, Placement, WallpaperSpec } from './types'

/** Where goals may be placed on a device: clear of the clock and the bottom buttons. */
export function safeArea(device: DeviceId, w: number, h: number): Area {
  const d = DEVICES[device]
  const side = w * 0.06
  return { x: side, y: h * d.safeTop, width: w - side * 2, height: h * (1 - d.safeTop - d.safeBottom) }
}

/** Works out where every goal goes. Pure: same input, same output. */
export function place(spec: WallpaperSpec, device: DeviceId, w: number, h: number, measure: Measure): Placement[] {
  const style = styleById(spec.styleId)
  const texts = spec.goals
    .map((g) => displayText(g, spec.privacy))
    .filter(Boolean)
    .map((t) => (style.uppercase ? t.toUpperCase() : t))
  const area = safeArea(device, w, h)
  if (spec.layout === 'scatter') return scatterLayout(texts, area, measure, spec.seed)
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

/** Draws the whole wallpaper onto a canvas of any size. */
export function render(ctx: CanvasRenderingContext2D, spec: WallpaperSpec, device: DeviceId, w: number, h: number, photo?: CanvasImageSource & { width: number; height: number }): Placement[] {
  const style = styleById(spec.styleId)
  ctx.save()
  ctx.clearRect(0, 0, w, h)
  if (photo && spec.photo) {
    // Cover the canvas with the photo, then lay a shade of the chosen colour over it so the words stay readable.
    const c = photoRect(photo.width, photo.height, w, h, spec.photo)
    ctx.drawImage(photo, c.x, c.y, c.width, c.height)
    ctx.globalAlpha = spec.photo.dim
    ctx.fillStyle = spec.backgroundColor ?? '#000000'
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1
  } else {
    style.background(ctx, w, h, spec.backgroundColor ?? style.base, Boolean(spec.backgroundColor))
  }
  const chosen = fontById(spec.fontId)
  const font = (size: number) => `${chosen?.weight ?? style.weight} ${size}px ${chosen?.family ?? style.font}`
  const measure: Measure = (text, size) => {
    ctx.font = font(size)
    return ctx.measureText(text).width
  }
  const placements = place(spec, device, w, h, measure)
  const onPhoto = Boolean(photo && spec.photo)
  for (const p of placements) {
    const raw = style.colors[p.colorIndex % style.colors.length]!
    let color = spec.textColor ?? (raw === 'accent' ? spec.accent : raw)
    // Paper's dark ink would vanish on a photo, so it turns white there unless the user picked a colour.
    if (onPhoto && !spec.textColor && style.id === 'paper') color = raw === 'accent' ? spec.accent : '#ffffff'
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate((p.rotation * Math.PI) / 180)
    ctx.font = font(p.size)
    ctx.textAlign = p.align
    ctx.textBaseline = 'middle'
    if (onPhoto) {
      ctx.shadowColor = 'rgba(0,0,0,0.6)'
      ctx.shadowBlur = p.size * 0.25
    }
    ctx.fillStyle = color
    ctx.fillText(p.text, 0, 0)
    ctx.restore()
  }
  ctx.restore()
  return placements
}
