/** A wallpaper is plain data. Everything the engine draws comes from this one object. */
export type LayoutId = 'list' | 'poster' | 'bottom' | 'zigzag' | 'columns' | 'border' | 'ring' | 'corners' | 'hero' | 'scatter'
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
  /** Accent colour some styles use for one of their text colours. */
  accent: string
  /** Background colour chosen by the user. Unset means the style's own background. With a photo, this is the shade laid over it. */
  backgroundColor?: string
  /** Text colour chosen by the user. Unset means the style's own colours. */
  textColor?: string
  /** A small heading above the goals, such as "2027". Optional. */
  title?: string
  /** Font chosen by the user (an id from fonts.ts). Unset means the style's own font. */
  fontId?: string
  /** Changing the seed reshuffles the scattered layout. */
  seed: number
  /**
   * Background photo settings. The photo itself never leaves the device.
   * dim: how strong the shade over the photo is, 0 to 1.
   * zoom: 1 fills the screen, larger zooms in. x and y pick which part shows, 0 to 1 (0.5 is the middle).
   */
  photo?: { dim: number; zoom?: number; x?: number; y?: number }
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
