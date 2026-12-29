/** A wallpaper is plain data. Everything the engine draws comes from this one object. */
export type LayoutId = 'list' | 'scatter' | 'free'
export type PrivacyId = 'off' | 'initials' | 'code'
export type DeviceId = 'iphone' | 'android' | 'desktop'

export interface Goal {
  text: string
  /** The user's own secret word for this goal, used when privacy is 'code'. */
  code?: string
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
  /** Positions chosen by hand, as fractions of the safe area (0 to 1). Used by the 'free' layout. */
  positions?: { x: number; y: number }[]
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
