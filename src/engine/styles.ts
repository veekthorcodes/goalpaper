/** Styles are data. To add a style, add one entry to STYLES. Nothing else needs to change. */
export interface Style {
  id: string
  name: string
  font: string
  weight: number
  uppercase: boolean
  listAlign: 'left' | 'center'
  /** Text colours, cycled per goal. 'accent' is replaced by the user's colour. */
  colors: string[]
  /** The style's own background colour, shown in the colour picker until the user picks another. */
  base: string
  /** Paints the background. `base` is the user's colour when they chose one, otherwise the style's own. */
  background: (ctx: CanvasRenderingContext2D, w: number, h: number, base: string, custom: boolean) => void
}

const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
const SERIF = "Georgia, 'Times New Roman', serif"
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
// Anton and Archivo Black ship with the app, so these two look the same on every device.
const TALL = "Anton, Impact, 'Arial Narrow', sans-serif"
const HEAVY = "'Archivo Black', system-ui, sans-serif"

const fill = (ctx: CanvasRenderingContext2D, w: number, h: number, color: string) => {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
}
const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

export const STYLES: Style[] = [
  {
    id: 'minimal', name: 'Minimal', font: SANS, weight: 500, uppercase: false, listAlign: 'left',
    colors: ['#f0f0f0', 'accent', '#aaaab2'], base: '#0e0e10',
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'gradient', name: 'Gradient', font: SANS, weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#ffffff'], base: '#ff785a',
    background: (ctx, w, h, base, custom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, base)
      if (custom) {
        // The user's colour fading into a deep shade of itself.
        fill(ctx, w, h, base)
        g.addColorStop(0, 'rgba(0,0,0,0)')
        g.addColorStop(1, 'rgba(0,0,0,0.65)')
      } else {
        g.addColorStop(0.5, '#9646c8')
        g.addColorStop(1, '#282878')
      }
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    },
  },
  {
    id: 'grid', name: 'Grid', font: MONO, weight: 700, uppercase: true, listAlign: 'left',
    colors: ['#e1f0ff', 'accent'], base: '#0c1c34',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      ctx.strokeStyle = 'rgba(140,180,255,0.14)'
      ctx.lineWidth = Math.max(1, w / 700)
      const step = w / 15
      ctx.beginPath()
      for (let x = 0; x <= w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h) }
      for (let y = 0; y <= h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y) }
      ctx.stroke()
    },
  },
  {
    id: 'neon', name: 'Neon', font: TALL, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#ff46aa', '#46e6ff', '#ffffff'], base: '#0a0618',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.1, h * 0.85, w * 0.95, 'rgba(255,40,140,0.55)')
      glow(ctx, w * 0.95, h * 0.05, w * 0.8, 'rgba(40,220,255,0.5)')
    },
  },
  {
    id: 'paper', name: 'Paper', font: SERIF, weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#30261c', 'accent', '#6e5a46'], base: '#f3ecde',
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'block', name: 'Block', font: HEAVY, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['accent', '#f05a3c', '#5a8cff', '#f0f0ec'], base: '#141414',
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
]

export const styleById = (id: string): Style => STYLES.find((s) => s.id === id) ?? STYLES[0]!
