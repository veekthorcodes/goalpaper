import { rng } from './text'
import type { Placement } from './types'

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

/** A turn for one scattered goal: mostly loose tilts, sometimes steep, sometimes standing on its side. */
function turn(rand: () => number): number {
  const kind = rand()
  const sign = rand() < 0.5 ? -1 : 1
  if (kind < 0.5) return sign * rand() * 30
  if (kind < 0.75) return sign * (35 + rand() * 30)
  return sign * (82 + rand() * 16)
}

/**
 * Goals thrown around the safe area at very different sizes and turns, never overlapping.
 * Each goal tries several free spots and takes the one furthest from the goals already placed,
 * so they spread over the whole screen instead of bunching up.
 */
export function scatterLayout(texts: string[], area: Area, measure: Measure, seed: number): Placement[] {
  // Sizes follow the smaller side of the area, so a wide desktop and a tall phone both look right.
  const unit = Math.min(area.width, area.height * 0.75)
  const gap = unit * 0.02
  // Try at full size first. If the goals do not all fit, start again a little smaller.
  for (let scale = 1; scale > 0.3; scale *= 0.82) {
    const rand = rng(seed)
    const placed: Placement[] = []
    const boxes: Box[] = []
    // The order is shuffled too, so the first goal is not always the one that gets the best spot.
    const order = texts.map((_, i) => i)
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[order[i], order[j]] = [order[j]!, order[i]!]
    }
    for (const i of order) {
      const text = texts[i]!
      let best: { p: Placement; b: Box; far: number } | undefined
      let found = 0
      // Turn and size are picked per goal, not per try, so easy-to-fit turns are not favoured. They are picked again if nothing fits.
      let rotation = turn(rand)
      let size = unit * (0.05 + rand() * 0.12) * scale
      for (let attempt = 0; attempt < 400 && found < 8; attempt++) {
        if (attempt > 0 && attempt % 80 === 0 && found === 0) {
          rotation = turn(rand)
          size = unit * (0.05 + rand() * 0.12) * scale
        }
        const p: Placement = {
          text,
          size: fit(text, size, area.width * 0.86, measure),
          x: area.x + rand() * area.width,
          y: area.y + rand() * area.height,
          rotation,
          colorIndex: i,
          align: 'center',
        }
        const b = boxOf(p, measure)
        const inside = b.left >= area.x && b.right <= area.x + area.width && b.top >= area.y && b.bottom <= area.y + area.height
        if (!inside || !boxes.every((o) => !overlaps(b, o, gap))) continue
        found++
        const far = placed.length === 0 ? 0 : Math.min(...placed.map((o) => Math.hypot(o.x - p.x, o.y - p.y)))
        if (!best || far > best.far) best = { p, b, far }
      }
      if (!best) break // this goal found no room at this size
      placed.push(best.p)
      boxes.push(best.b)
    }
    if (placed.length === texts.length) return placed.sort((a, b) => a.colorIndex - b.colorIndex)
  }
  // Nothing fitted even when small: a tidy list is better than overlapping words.
  return listLayout(texts, area, measure, 'center')
}
