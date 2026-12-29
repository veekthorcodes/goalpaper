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
  const base = Math.min(area.width * 0.11, (area.height / texts.length) * 0.42)
  const step = Math.min(area.height / texts.length, base * 2)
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

/*
 * The arranged layouts below share the same rules: every goal is centred on its x and y,
 * stays inside the safe area, and never overlaps another goal. They take no seed, so the
 * same goals always give the same wallpaper.
 */

const unitOf = (area: Area) => Math.min(area.width, area.height * 0.75)
const at = (text: string, i: number, x: number, y: number, size: number, rotation = 0): Placement => ({ text, x, y, size, rotation, colorIndex: i, align: 'center' })

/** Goals one under another, pushed to the left and right edges in turn. */
export function zigzagLayout(texts: string[], area: Area, measure: Measure): Placement[] {
  const n = texts.length
  const step = Math.min(area.height / n, unitOf(area) * 0.22)
  const top = area.y + (area.height - step * n) / 2
  return texts.map((t, i) => {
    const size = fit(t, Math.min(unitOf(area) * 0.08, step * 0.5), area.width * 0.7, measure)
    const half = measure(t, size) / 2
    const x = i % 2 === 0 ? area.x + area.width * 0.03 + half : area.x + area.width * 0.97 - half
    return at(t, i, x, top + step * (i + 0.5), size)
  })
}

/** Each goal standing on its side, in columns across the screen. */
export function columnsLayout(texts: string[], area: Area, measure: Measure): Placement[] {
  const n = texts.length
  const col = Math.min(area.width / n, unitOf(area) * 0.3)
  const left = area.x + (area.width - col * n) / 2
  return texts.map((t, i) => at(t, i, left + col * (i + 0.5), area.y + area.height / 2, fit(t, Math.min(unitOf(area) * 0.09, col * 0.5), area.height * 0.9, measure), -90))
}

/** Goals running along the edges of the screen like a frame of words. A fifth goal sits in the middle. */
export function borderLayout(texts: string[], area: Area, measure: Measure): Placement[] {
  const size = unitOf(area) * 0.06
  const band = size * 1.3
  const cx = area.x + area.width / 2
  const cy = area.y + area.height / 2
  const wide = area.width - band * 2.4
  const tall = area.height - band * 2.4
  return texts.map((t, i) => {
    if (i === 0) return at(t, i, cx, area.y + band / 2, fit(t, size, wide, measure))
    if (i === 1) return at(t, i, area.x + area.width - band / 2, cy, fit(t, size, tall, measure), 90)
    if (i === 2) return at(t, i, cx, area.y + area.height - band / 2, fit(t, size, wide, measure))
    if (i === 3) return at(t, i, area.x + band / 2, cy, fit(t, size, tall, measure), -90)
    return at(t, i, cx, cy, fit(t, unitOf(area) * 0.1, wide * 0.9, measure))
  })
}

/** Goals around a circle, each turned to follow the curve. */
export function ringLayout(texts: string[], area: Area, measure: Measure): Placement[] {
  const n = texts.length
  const cx = area.x + area.width / 2
  const cy = area.y + area.height / 2
  if (n === 1) return [at(texts[0]!, 0, cx, cy, fit(texts[0]!, unitOf(area) * 0.1, area.width * 0.9, measure))]
  // Shrink the ring until every turned goal sits inside the area without touching its neighbours.
  for (let scale = 1; scale > 0.2; scale *= 0.9) {
    const r = Math.min(area.width, area.height) * 0.36
    const room = n === 2 ? r * 1.6 : 2 * r * Math.sin(Math.PI / n) * 0.8
    const placed = texts.map((t, i) => {
      const angle = -90 + (360 * i) / n
      let turn = angle + 90
      if (turn > 90 && turn < 270) turn -= 180 // never upside down
      const rad = (angle * Math.PI) / 180
      return at(t, i, cx + r * Math.cos(rad), cy + r * Math.sin(rad), fit(t, unitOf(area) * 0.07 * scale, room * scale, measure), turn)
    })
    if (fits(placed, area, measure)) return placed
  }
  return listLayout(texts, area, measure, 'center')
}

/** Goals in the four corners. A fifth goal sits in the middle. */
export function cornersLayout(texts: string[], area: Area, measure: Measure): Placement[] {
  const size = unitOf(area) * 0.06
  return texts.map((t, i) => {
    if (i === 4) return at(t, i, area.x + area.width / 2, area.y + area.height / 2, fit(t, unitOf(area) * 0.1, area.width * 0.9, measure))
    const s = fit(t, size, area.width * 0.46, measure)
    const half = measure(t, s) / 2
    const x = i % 2 === 0 ? area.x + half : area.x + area.width - half
    const y = i < 2 ? area.y + s * 0.7 : area.y + area.height - s * 0.7
    return at(t, i, x, y, s)
  })
}

/** The first goal very large, the rest small underneath it. */
export function heroLayout(texts: string[], area: Area, measure: Measure): Placement[] {
  const unit = unitOf(area)
  const rest = texts.length - 1
  const big = fit(texts[0] ?? '', Math.min(unit * 0.17, area.height * 0.25), area.width * 0.94, measure)
  const small = Math.min(unit * 0.05, (area.height * 0.4) / Math.max(1, rest) / 2)
  const step = small * 2.1
  const total = big * 1.5 + rest * step
  const top = area.y + (area.height - total) / 2
  return texts.map((t, i) =>
    i === 0 ? at(t, i, area.x + area.width / 2, top + big * 0.6, big) : at(t, i, area.x + area.width / 2, top + big * 1.5 + step * (i - 0.5), fit(t, small, area.width * 0.9, measure)),
  )
}

/** True when every goal is inside the area and none overlap. */
export function fits(placed: Placement[], area: Area, measure: Measure): boolean {
  const boxes = placed.map((p) => boxOf(p, measure))
  const inside = boxes.every((b) => b.left >= area.x - 1 && b.right <= area.x + area.width + 1 && b.top >= area.y - 1 && b.bottom <= area.y + area.height + 1)
  return inside && boxes.every((a, i) => boxes.every((b, j) => i >= j || !overlaps(a, b)))
}

/** Every arranged layout by id. If one cannot fit the goals cleanly, the plain list is used instead. */
export const ARRANGED = { zigzag: zigzagLayout, columns: columnsLayout, border: borderLayout, ring: ringLayout, corners: cornersLayout, hero: heroLayout }

export function arrangedLayout(id: keyof typeof ARRANGED, texts: string[], area: Area, measure: Measure): Placement[] {
  if (texts.length === 0) return []
  const placed = ARRANGED[id](texts, area, measure)
  return fits(placed, area, measure) ? placed : listLayout(texts, area, measure, 'center')
}

/*
 * Poster layouts: big type that fills the width, stacked tight, the way a printed poster is set.
 * Lines sit closer than the other layouts allow, so they are checked for staying on screen only.
 */

/** Every goal scaled to fill the full width, stacked into one block in the middle. Short goals come out huge. */
export function posterLayout(texts: string[], area: Area, measure: Measure, tight: boolean): Placement[] {
  if (texts.length === 0) return []
  const lead = tight ? 1.0 : 1.14
  const cap = area.height * 0.3
  let sizes = texts.map((t) => Math.min(cap, (area.width / Math.max(1, measure(t, 100))) * 100))
  const total = () => sizes.reduce((sum, v) => sum + v * lead, 0)
  if (total() > area.height) sizes = sizes.map((v) => (v * area.height) / total())
  let y = area.y + (area.height - total()) / 2
  return texts.map((t, i) => {
    const size = sizes[i]!
    const p: Placement = { text: t, x: area.x, y: y + (size * lead) / 2, size, rotation: 0, colorIndex: i, align: 'left' }
    y += size * lead
    return p
  })
}

/** A large left-aligned stack sitting at the bottom of the screen, leaving the top clear. */
export function bottomLayout(texts: string[], area: Area, measure: Measure, tight: boolean): Placement[] {
  if (texts.length === 0) return []
  const lead = tight ? 1.08 : 1.2
  const longest = Math.max(...texts.map((t) => measure(t, 100)))
  const size = Math.min(unitOf(area) * 0.15, (area.width / longest) * 100, area.height / (texts.length * lead))
  const top = area.y + area.height - texts.length * size * lead
  return texts.map((t, i) => ({ text: t, x: area.x, y: top + size * lead * (i + 0.5), size, rotation: 0, colorIndex: i, align: 'left' as const }))
}
