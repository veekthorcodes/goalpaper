/** A wallpaper is plain data. Everything the engine draws comes from this one object. */
export type LayoutId = 'list' | 'scatter' | 'free'
export type PrivacyId = 'off' | 'initials' | 'code'
export type DeviceId = 'iphone' | 'android' | 'desktop'

export interface Goal {
  text: string
  /** The user's own secret word for this goal, used when privacy is 'code'. */
  code?: string
}

/** Where one goal sits when placed by hand. x and y are fractions of the safe area (0 to 1). */
export interface FreePosition {
  x: number
  y: number
  /** Turn in degrees, -180 to 180. Defaults to 0. */
  rotation?: number
  /** Size multiplier. Defaults to 1. */
  scale?: number
}

export interface WallpaperSpec {
  styleId: string
  layout: LayoutId
  privacy: PrivacyId
  goals: Goal[]
  /** Accent colour as a CSS colour string. */
  accent: string
  /** Changing the seed reshuffles the scattered layout. */
  seed: number
  /** Positions chosen by hand. Used by the 'free' layout. */
  positions?: FreePosition[]
  /** Background photo settings. The photo itself never leaves the device. */
  photo?: { dim: number }
}

export interface Placement {
  text: string
  /** Centre of the text, in pixels. */
  x: number
  y: number
  size: number
  /** Rotation in degrees. */
  rotation: number
  colorIndex: number
  align: 'left' | 'center'
}

export const MAX_GOALS = 5
