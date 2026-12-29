import { rng } from './text'
import type { FreePosition, Placement } from './types'

export interface Area {
  x: number
  y: number
  width: number
  height: number
}

/** Measures how wide a piece of text is at a given font size. The renderer supplies the real one. */
export type Measure = (text: string, size: number) => number

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** The upright box that contains a rotated piece of text. */
export function boxOf(p: Placement, measure: Measure): Box {
  const w = measure(p.text, p.size)
  const h = p.size * 1.2
  const r = (Math.abs(p.rotation) * Math.PI) / 180
  const bw = w * Math.cos(r) + h * Math.sin(r)
  const bh = w * Math.sin(r) + h * Math.cos(r)
  const cx = p.align === 'left' ? p.x + w / 2 : p.x
  return { left: cx - bw / 2, top: p.y - bh / 2, right: cx + bw / 2, bottom: p.y + bh / 2 }
}

export const overlaps = (a: Box, b: Box, gap = 0) =>
  !(a.right + gap < b.left || a.left - gap > b.right || a.bottom + gap < b.top || a.top - gap > b.bottom)

/** Shrinks a font size until the text fits the given width. */
function fit(text: string, size: number, maxWidth: number, measure: Measure): number {
  let s = size
  while (s > 8 && measure(text, s) > maxWidth) s *= 0.94
  return s
}

/** Goals one under another, centred in the safe area. */
export function listLayout(texts: string[], area: Area, measure: Measure, align: 'left' | 'center'): Placement[] {
  if (texts.length === 0) return []
  const base = Math.min(area.width * 0.085, (area.height / texts.length) * 0.42)
  const step = Math.min(area.height / texts.length, base * 2.5)
  const top = area.y + (area.height - step * texts.length) / 2 + step / 2
  return texts.map((text, i) => ({
    text,
    x: align === 'left' ? area.x + area.width * 0.06 : area.x + area.width / 2,
    y: top + i * step,
    size: fit(text, base, area.width * 0.88, measure),
    rotation: 0,
    colorIndex: i,
    align,
  }))
}

/** Goals placed around the safe area at different sizes and tilts, never overlapping. */
export function scatterLayout(texts: string[], area: Area, measure: Measure, seed: number): Placement[] {
  // Sizes follow the smaller side of the area, so a wide desktop and a tall phone both look right.
  const unit = Math.min(area.width, area.height * 0.75)
  const gap = unit * 0.02
  // Try at full size first. If the goals do not all fit, start again a little smaller.
  for (let scale = 1; scale > 0.3; scale *= 0.82) {
    const rand = rng(seed)
    const placed: Placement[] = []
    const boxes: Box[] = []
    for (const [i, text] of texts.entries()) {
      for (let attempt = 0; attempt < 300 && placed.length === i; attempt++) {
        const p: Placement = {
          text,
          size: fit(text, unit * (0.07 + rand() * 0.07) * scale, area.width * 0.86, measure),
          x: area.x + rand() * area.width,
          y: area.y + rand() * area.height,
          rotation: (rand() - 0.5) * 24,
          colorIndex: i,
          align: 'center',
        }
        const b = boxOf(p, measure)
        const inside = b.left >= area.x && b.right <= area.x + area.width && b.top >= area.y && b.bottom <= area.y + area.height
        if (inside && boxes.every((o) => !overlaps(b, o, gap))) {
          placed.push(p)
          boxes.push(b)
        }
      }
      if (placed.length === i) break // this goal found no room at this size
    }
    if (placed.length === texts.length) return placed
  }
  // Nothing fitted even when small: a tidy list is better than overlapping words.
  return listLayout(texts, area, measure, 'center')
}

/** Goals at positions the user chose by hand, each with its own turn and size. Missing positions fall back to a list. */
export function freeLayout(texts: string[], area: Area, measure: Measure, positions: FreePosition[] | undefined): Placement[] {
  const fallback = listLayout(texts, area, measure, 'center')
  return texts.map((_, i) => {
    const pos = positions?.[i]
    const base = fallback[i]!
    if (!pos) return base
    const p: Placement = { ...base, size: base.size * (pos.scale ?? 1), rotation: pos.rotation ?? 0, x: area.x + pos.x * area.width, y: area.y + pos.y * area.height }
    // Keep the middle of the text on screen, and the whole of it when it fits.
    const b = boxOf(p, measure)
    const halfW = Math.min((b.right - b.left) / 2, area.width / 2)
    const halfH = Math.min((b.bottom - b.top) / 2, area.height / 2)
    p.x = Math.min(area.x + area.width - halfW, Math.max(area.x + halfW, p.x))
    p.y = Math.min(area.y + area.height - halfH, Math.max(area.y + halfH, p.y))
    return p
  })
}
