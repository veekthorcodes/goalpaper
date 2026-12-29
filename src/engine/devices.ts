import type { DeviceId } from './types'

export interface Device {
  id: DeviceId
  name: string
  width: number
  height: number
  /** Fractions of the height kept clear for the clock (top) and the buttons (bottom). */
  safeTop: number
  safeBottom: number
}

export const DEVICES: Record<DeviceId, Device> = {
  iphone: { id: 'iphone', name: 'iPhone', width: 1290, height: 2796, safeTop: 0.3, safeBottom: 0.12 },
  android: { id: 'android', name: 'Android', width: 1440, height: 3200, safeTop: 0.28, safeBottom: 0.1 },
  desktop: { id: 'desktop', name: 'Desktop', width: 2560, height: 1440, safeTop: 0.12, safeBottom: 0.12 },
}
