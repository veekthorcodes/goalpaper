import type { Goal, PrivacyId } from './types'

/** "Move to Germany" becomes "MTG". */
export function initials(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

/** What is actually written on the wallpaper for one goal. */
export function displayText(goal: Goal, privacy: PrivacyId): string {
  const text = goal.text.trim()
  if (privacy === 'initials') return initials(text)
  if (privacy === 'code') return goal.code?.trim() || initials(text)
  return text
}

/** Small seeded random generator, so the same seed always gives the same layout. */
export function rng(seed: number): () => number {
  let a = seed >>> 0 || 1
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
