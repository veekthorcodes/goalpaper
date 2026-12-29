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
  /**
   * How each goal is drawn. This is what makes styles look different from each other, beyond colour and font.
   * plain: just the words. highlight: words on a block of colour. outline: every other goal is hollow.
   * glow: lit like a neon tube. comic: thick black edge with a drop shadow. ruled: a thin line under each goal.
   * stacked: a solid shadow stepping away behind the words.
   */
  treatment?: 'plain' | 'highlight' | 'outline' | 'glow' | 'comic' | 'ruled' | 'stacked'
  /** For highlight: block colours cycled per goal, and the colour of the words on them. */
  highlight?: { fills: string[]; ink: string }
  /** For stacked: the colour of the shadow. */
  shadow?: string
  /** Something written before each goal: 01, 02… or a prompt or an empty box. */
  prefix?: 'number' | 'prompt' | 'box'
  /** Colour of the prefix and of the small heading. 'accent' is the user's colour. */
  detail?: string
  /** Film grain over the whole wallpaper, 0 to 1. Takes the flat, computer-made look away. */
  grain?: number
  /** Darker corners, to pull the eye to the words. */
  vignette?: boolean
}

const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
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
    colors: ['#f2f2f2'], base: '#0e0e10', prefix: 'number', detail: '#6f6f7a', grain: 0.05,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'block', name: 'Poster', font: HEAVY, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['accent', '#f05a3c', '#5a8cff', '#f0f0ec'], base: '#141414', detail: '#8a8a92', grain: 0.08,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'highlight', name: 'Highlighter', font: 'Poppins, system-ui, sans-serif', weight: 700, uppercase: false, listAlign: 'left',
    colors: ['#141414'], base: '#f4f1ea', treatment: 'highlight', highlight: { fills: ['#ffe14d', '#9df0c8', '#ffb3d1', '#a9d4ff'], ink: '#141414' }, detail: '#8c877b', grain: 0.07,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'label', name: 'Label tape', font: HEAVY, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#ffffff'], base: '#e4402f', treatment: 'highlight', highlight: { fills: ['#0d0d0d'], ink: '#ffffff' }, detail: '#3a0c07', grain: 0.08,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'outline', name: 'Outline', font: TALL, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#ffffff'], base: '#0a0a0a', treatment: 'outline', detail: '#7a7a7a', grain: 0.06,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'swiss', name: 'Swiss red', font: "'Space Grotesk', system-ui, sans-serif", weight: 700, uppercase: false, listAlign: 'left',
    colors: ['#ffffff'], base: '#e10600', prefix: 'number', detail: '#1a0000', grain: 0.05,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'mono-light', name: 'Black on white', font: HEAVY, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#0a0a0a'], base: '#ffffff', treatment: 'ruled', detail: '#9a9a9a',
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'brush', name: 'Brush lettering', font: "'Permanent Marker', cursive", weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#161616'], base: '#f4efe6', detail: '#c2281d', grain: 0.1,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'brush-dark', name: 'Brush on black', font: "'Permanent Marker', cursive", weight: 400, uppercase: true, listAlign: 'center',
    colors: ['#ffffff', '#ff3b30'], base: '#090909', detail: '#ff3b30', grain: 0.12, vignette: true,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'paper', name: 'Editorial', font: "'Playfair Display', Georgia, serif", weight: 700, uppercase: false, listAlign: 'left',
    colors: ['#2a2118'], base: '#f3ecde', treatment: 'ruled', prefix: 'number', detail: '#b0522d', grain: 0.09,
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'gold', name: 'Black and gold', font: "'Playfair Display', Georgia, serif", weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#e7c873', '#f6e7b4'], base: '#0b0b0b', treatment: 'ruled', detail: '#8f7a3e', grain: 0.06, vignette: true,
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.5, h * 0.5, Math.max(w, h) * 0.6, 'rgba(231,200,115,0.12)')
    },
  },
  {
    id: 'gradient', name: 'Gradient', font: 'Poppins, system-ui, sans-serif', weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#ffffff'], base: '#ff785a', detail: 'rgba(255,255,255,0.7)', grain: 0.07,
    background: (ctx, w, h, base, custom) => {
      const g = ctx.createLinearGradient(0, 0, w * 0.4, h)
      if (custom) {
        fill(ctx, w, h, base)
        g.addColorStop(0, 'rgba(0,0,0,0)')
        g.addColorStop(1, 'rgba(0,0,0,0.65)')
      } else {
        g.addColorStop(0, '#ff785a')
        g.addColorStop(0.5, '#9646c8')
        g.addColorStop(1, '#282878')
      }
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      // Soft blobs of light, so it reads as a blended mesh and not a plain fade.
      glow(ctx, w * 0.95, h * 0.2, w * 0.9, 'rgba(255,200,120,0.45)')
      glow(ctx, w * 0.05, h * 0.75, w * 0.9, 'rgba(60,120,255,0.4)')
    },
  },
  {
    id: 'neon', name: 'Neon sign', font: 'Pacifico, cursive', weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#ff4fb8', '#46e6ff', '#fff36b'], base: '#07040f', treatment: 'glow', detail: '#8a7fb0', vignette: true,
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      // Faint brick rows behind the sign.
      ctx.strokeStyle = 'rgba(255,255,255,0.035)'
      ctx.lineWidth = Math.max(1, w / 600)
      const row = h / 46
      for (let y = 0, r = 0; y < h; y += row, r++) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
        for (let x = r % 2 ? row : 0; x < w; x += row * 2) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + row); ctx.stroke() }
      }
    },
  },
  {
    id: 'grid', name: 'Blueprint', font: MONO, weight: 700, uppercase: true, listAlign: 'left',
    colors: ['#e1f0ff'], base: '#0c1c34', prefix: 'box', detail: 'accent',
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
    id: 'terminal', name: 'Terminal', font: 'VT323, monospace', weight: 400, uppercase: false, listAlign: 'left',
    colors: ['#3dff6e'], base: '#020a04', treatment: 'glow', prefix: 'prompt', detail: '#1f9c44',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      ctx.fillStyle = 'rgba(255,255,255,0.03)'
      const line = Math.max(2, h / 400)
      for (let y = 0; y < h; y += line * 3) ctx.fillRect(0, y, w, line)
    },
  },
  {
    id: 'arcade', name: 'Retro arcade', font: "'Press Start 2P', monospace", weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#39ff88', '#ff4fd8', '#ffe94a', '#4fd8ff'], base: '#140a2e', treatment: 'stacked', shadow: '#000000', detail: '#8f7fd0',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      ctx.fillStyle = 'rgba(255,255,255,0.045)'
      const line = Math.max(2, h / 350)
      for (let y = 0; y < h; y += line * 3) ctx.fillRect(0, y, w, line)
      glow(ctx, w * 0.5, h * 1.05, w, 'rgba(255,79,216,0.35)')
    },
  },
  {
    id: 'comic', name: 'Comic', font: 'Bangers, Impact, sans-serif', weight: 400, uppercase: true, listAlign: 'center',
    colors: ['#ffffff', '#ff4b4b', '#5ad1ff'], base: '#ffd92e', treatment: 'comic', detail: '#111111',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      ctx.fillStyle = 'rgba(0,0,0,0.10)'
      const step = w / 22
      for (let y = 0, row = 0; y < h + step; y += step, row++) {
        const r = (step / 2) * 0.75 * (y / h)
        for (let x = row % 2 ? step / 2 : 0; x < w + step; x += step) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill() }
      }
    },
  },
  {
    id: 'sunset', name: 'Retro sunset', font: 'Righteous, system-ui, sans-serif', weight: 400, uppercase: true, listAlign: 'center',
    colors: ['#fff3d6'], base: '#2b1055', treatment: 'stacked', shadow: '#7a1f6b', detail: '#ffd08a', grain: 0.08,
    background: (ctx, w, h, base, custom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, custom ? base : '#2b1055')
      g.addColorStop(0.6, custom ? base : '#d6336c')
      g.addColorStop(1, custom ? '#000000' : '#ff9f1c')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      // A striped sun low on the screen.
      const cx = w / 2, cy = h * 0.86, r = w * 0.34
      ctx.save()
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip()
      const sun = ctx.createLinearGradient(0, cy - r, 0, cy + r)
      sun.addColorStop(0, '#ffe66d'); sun.addColorStop(1, '#ff5e7e')
      ctx.fillStyle = sun
      for (let i = 0, y = cy - r; y < cy + r; i++) { const band = r * (0.2 - i * 0.017); ctx.fillRect(cx - r, y, r * 2, Math.max(band, r * 0.03)); y += Math.max(band, r * 0.03) + r * 0.035 }
      ctx.restore()
    },
  },
  {
    id: 'rock', name: 'Rock', font: "'Metal Mania', Impact, sans-serif", weight: 400, uppercase: true, listAlign: 'center',
    colors: ['#ffffff', '#e01e2b', '#bdbdbd'], base: '#070707', treatment: 'stacked', shadow: '#5a0a10', detail: '#e01e2b', grain: 0.16, vignette: true,
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.5, h * 1.02, w * 1.1, 'rgba(200,20,30,0.5)')
    },
  },
  {
    id: 'bubblegum', name: 'Bubblegum pink', font: 'Pacifico, cursive', weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#ffffff', '#fff27a'], base: '#ff3d9a', treatment: 'stacked', shadow: '#c2146b', detail: '#ffd6ec',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.9, h * 0.1, w * 0.8, 'rgba(255,255,255,0.35)')
      glow(ctx, w * 0.05, h * 0.9, w * 0.9, 'rgba(160,30,200,0.30)')
    },
  },
  {
    id: 'pastel', name: 'Soft pastel', font: "'Dancing Script', cursive", weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#5b4a78', '#a8456f', '#2f6f78'], base: '#f3e3f5', detail: '#9a86b8', grain: 0.05,
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.15, h * 0.15, w * 0.9, 'rgba(255,200,220,0.8)')
      glow(ctx, w * 0.9, h * 0.55, w * 0.9, 'rgba(190,225,255,0.8)')
      glow(ctx, w * 0.2, h * 0.95, w * 0.8, 'rgba(255,240,190,0.7)')
    },
  },
  {
    id: 'chalk', name: 'Chalkboard', font: "'Fredericka the Great', Georgia, serif", weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#f5f5ef', '#ffe08a', '#ffb3c1'], base: '#243b33', prefix: 'box', detail: '#c9d6cf', grain: 0.14,
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.25, h * 0.3, w * 0.7, 'rgba(255,255,255,0.07)')
      glow(ctx, w * 0.8, h * 0.7, w * 0.8, 'rgba(255,255,255,0.06)')
    },
  },
  {
    id: 'space', name: 'Night sky', font: "'Space Grotesk', system-ui, sans-serif", weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#ffffff', '#b9c7ff'], base: '#05060f', detail: '#7f8bd0', vignette: true,
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.2, h * 0.25, w * 0.9, 'rgba(90,70,200,0.35)')
      glow(ctx, w * 0.9, h * 0.8, w * 0.8, 'rgba(30,120,200,0.25)')
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 140; i++) {
        const x = ((i * 7919) % 1000) / 1000
        const y = ((i * 6007 + 131) % 1000) / 1000
        ctx.globalAlpha = 0.3 + ((i * 37) % 70) / 100
        ctx.beginPath(); ctx.arc(x * w, y * h, (w / 900) * (1 + (i % 4)), 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1
    },
  },
]

export const styleById = (id: string): Style => STYLES.find((s) => s.id === id) ?? STYLES[0]!
