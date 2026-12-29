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
  /** Accent colour some styles use for one of their text colours. */
  accent: string
  /** Background colour chosen by the user. Unset means the style's own background. With a photo, this is the shade laid over it. */
  backgroundColor?: string
  /** Text colour chosen by the user. Unset means the style's own colours. */
  textColor?: string
  /** Changing the seed reshuffles the scattered layout. */
  seed: number
  /** Positions chosen by hand. Used by the 'free' layout. */
  positions?: FreePosition[]
  /** Background photo settings. dim is how strong the shade over the photo is, 0 to 1. The photo itself never leaves the device. */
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
