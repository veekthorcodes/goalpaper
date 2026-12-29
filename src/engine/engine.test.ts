import { describe, expect, it } from 'vitest'
import { photoRect } from './render'
import { STYLES } from './styles'
import { ARRANGED, bottomLayout, fits, boxOf, listLayout, posterLayout, overlaps, scatterLayout, type Area, type Measure } from './layout'
import { displayText, initials } from './text'

// A stand-in for the browser's text measuring: every character is 0.55 of the font size wide.
const measure: Measure = (text, size) => text.length * size * 0.55
const phone: Area = { x: 60, y: 800, width: 1170, height: 1600 }
const desktop: Area = { x: 150, y: 170, width: 2250, height: 1090 }
const goals = ['Move to Germany', 'Speak German', 'Pass the interviews', 'Make music daily', 'Build Hemlique']

describe('private text', () => {
  it('turns a goal into initials', () => {
    expect(initials('Move to Germany')).toBe('MTG')
    expect(initials('  make   music daily ')).toBe('MMD')
  })
  it('uses the code word when one is set, and initials when it is not', () => {
    expect(displayText({ text: 'Move to Germany', code: 'Berlin' }, 'code')).toBe('Berlin')
    expect(displayText({ text: 'Move to Germany' }, 'code')).toBe('MTG')
    expect(displayText({ text: 'Move to Germany', code: 'Berlin' }, 'off')).toBe('Move to Germany')
  })
})

describe('scattered layout', () => {
  it('keeps every goal, inside the safe area, with no overlaps, for many shuffles', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const area = seed % 2 ? phone : desktop
      const placed = scatterLayout(goals, area, measure, seed)
      expect(placed).toHaveLength(goals.length)
      const boxes = placed.map((p) => boxOf(p, measure))
      for (const b of boxes) {
        expect(b.left).toBeGreaterThanOrEqual(area.x - 1)
        expect(b.right).toBeLessThanOrEqual(area.x + area.width + 1)
        expect(b.top).toBeGreaterThanOrEqual(area.y - 1)
        expect(b.bottom).toBeLessThanOrEqual(area.y + area.height + 1)
      }
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) expect(overlaps(boxes[i]!, boxes[j]!)).toBe(false)
    }
  })
  it('gives the same result for the same seed and a different one for another seed', () => {
    expect(scatterLayout(goals, phone, measure, 7)).toEqual(scatterLayout(goals, phone, measure, 7))
    expect(scatterLayout(goals, phone, measure, 7)).not.toEqual(scatterLayout(goals, phone, measure, 8))
  })
})

describe('list layout', () => {
  it('fits every line inside the width', () => {
    const placed = listLayout([...goals, 'A very long goal that would not fit on one line otherwise'], phone, measure, 'left')
    for (const p of placed) expect(measure(p.text, p.size)).toBeLessThanOrEqual(phone.width * 0.88 + 1)
  })
})

describe('scatter variety', () => {
  it('gives noticeably different turns across shuffles, flat ones most often', () => {
    const turns = new Set<number>()
    let sideways = 0
    let flat = 0
    for (let seed = 1; seed <= 200; seed++) {
      for (const p of scatterLayout(goals, phone, measure, seed)) {
        turns.add(Math.round(p.rotation))
        if (Math.abs(p.rotation) > 80) sideways++
        if (Math.abs(p.rotation) < 30) flat++
      }
    }
    expect(turns.size).toBeGreaterThan(60)
    expect(sideways).toBeGreaterThan(20)
    expect(flat).toBeGreaterThan(sideways)
  })
})

describe('photo crop', () => {
  it('always covers the whole screen, at any zoom and position', () => {
    for (const [pw, ph] of [[4000, 3000], [900, 1600], [500, 500]]) {
      for (const zoom of [undefined, 1, 2.5, 4]) {
        for (const x of [undefined, 0, 0.3, 1, 7]) {
          for (const y of [undefined, 0, 0.8, 1, -3]) {
            const r = photoRect(pw!, ph!, 1290, 2796, { zoom, x, y })
            expect(r.x).toBeLessThanOrEqual(0.001)
            expect(r.y).toBeLessThanOrEqual(0.001)
            expect(r.x + r.width).toBeGreaterThanOrEqual(1290 - 0.001)
            expect(r.y + r.height).toBeGreaterThanOrEqual(2796 - 0.001)
          }
        }
      }
    }
  })
})

describe('styles', () => {
  it('have unique ids and a usable base colour', () => {
    expect(new Set(STYLES.map((s) => s.id)).size).toBe(STYLES.length)
    for (const s of STYLES) {
      expect(s.base).toMatch(/^#[0-9a-f]{6}$/)
      expect(s.colors.length).toBeGreaterThan(0)
    }
  })
})

describe('arranged layouts', () => {
  const short = ['Move to Germany', 'Speak German', 'Make music daily', 'Ship Hemlique', 'Save money']
  for (const id of Object.keys(ARRANGED) as (keyof typeof ARRANGED)[]) {
    it(`${id}: every goal inside the area, none overlapping, for 1 to 5 goals on phone and desktop`, () => {
      for (const area of [phone, desktop]) {
        for (let n = 1; n <= 5; n++) {
          const placed = ARRANGED[id](short.slice(0, n), area, measure)
          expect(placed).toHaveLength(n)
          expect(fits(placed, area, measure), `${id} with ${n} goals on ${area === phone ? 'phone' : 'desktop'}`).toBe(true)
        }
      }
    })
  }
})

describe('poster layouts', () => {
  const short = ['Move to Germany', 'Speak German', 'Save', 'Ship Hemlique', 'Make music every single day']
  for (const [name, layout] of [['poster', posterLayout], ['bottom', bottomLayout]] as const) {
    it(`${name}: every goal stays on screen, top to bottom in order, for 1 to 5 goals`, () => {
      for (const area of [phone, desktop]) {
        for (const tight of [true, false]) {
          for (let n = 1; n <= 5; n++) {
            const placed = layout(short.slice(0, n), area, measure, tight)
            expect(placed).toHaveLength(n)
            placed.forEach((p, i) => {
              const b = boxOf(p, measure)
              expect(b.left).toBeGreaterThanOrEqual(area.x - 1)
              expect(b.right).toBeLessThanOrEqual(area.x + area.width + 1)
              expect(p.y - p.size / 2).toBeGreaterThanOrEqual(area.y - 1)
              expect(p.y + p.size / 2).toBeLessThanOrEqual(area.y + area.height + 1)
              if (i > 0) expect(p.y).toBeGreaterThan(placed[i - 1]!.y)
            })
          }
        }
      }
    })
  }
  it('poster makes a short goal bigger than a long one', () => {
    const [long, tiny] = posterLayout(['Make music every single day', 'Save'], phone, measure, true)
    expect(tiny!.size).toBeGreaterThan(long!.size)
  })
})
