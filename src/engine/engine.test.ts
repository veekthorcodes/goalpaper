import { describe, expect, it } from 'vitest'
import { boxOf, freeLayout, listLayout, overlaps, scatterLayout, type Area, type Measure } from './layout'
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

describe('place it myself', () => {
  it('applies the turn and size chosen for each goal', () => {
    const placed = freeLayout(goals, phone, measure, [{ x: 0.5, y: 0.5, rotation: 90, scale: 2 }])
    const plain = freeLayout(goals, phone, measure, [{ x: 0.5, y: 0.5 }])
    expect(placed[0]!.rotation).toBe(90)
    expect(placed[0]!.size).toBeCloseTo(plain[0]!.size * 2)
    expect(plain[0]!.rotation).toBe(0)
  })
  it('keeps a goal on screen however far it is dragged or turned', () => {
    for (const rotation of [0, 45, 90, 135, 180, -90]) {
      for (const pos of [{ x: -1, y: -1 }, { x: 2, y: 2 }, { x: 0, y: 1 }]) {
        const [p] = freeLayout(['Speak German'], phone, measure, [{ ...pos, rotation }])
        const b = boxOf(p!, measure)
        expect(b.left).toBeGreaterThanOrEqual(phone.x - 1)
        expect(b.right).toBeLessThanOrEqual(phone.x + phone.width + 1)
        expect(b.top).toBeGreaterThanOrEqual(phone.y - 1)
        expect(b.bottom).toBeLessThanOrEqual(phone.y + phone.height + 1)
      }
    }
  })
})
