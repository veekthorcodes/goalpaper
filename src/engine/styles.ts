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
  // More looks. Each one is only data plus a small background painter.
  {
    id: 'mono-dark', name: 'Black and white', font: HEAVY, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#ffffff'], base: '#000000',
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'mono-light', name: 'White and black', font: HEAVY, weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#0a0a0a'], base: '#ffffff',
    background: (ctx, w, h, base) => fill(ctx, w, h, base),
  },
  {
    id: 'brush', name: 'Paintbrush', font: "'Permanent Marker', cursive", weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#161616', '#c2281d', '#1d4fc2'], base: '#f4efe6',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      // A few broad, dry brush strokes across the page.
      const strokes: [number, number, number, string][] = [[0.18, -0.12, 0.09, 'rgba(224,74,58,0.30)'], [0.47, 0.1, 0.12, 'rgba(244,180,40,0.30)'], [0.8, -0.07, 0.08, 'rgba(40,110,220,0.26)']]
      ctx.lineCap = 'round'
      for (const [y, tilt, thick, color] of strokes) {
        ctx.strokeStyle = color
        for (let k = 0; k < 7; k++) {
          ctx.lineWidth = w * thick * (0.18 + (k % 3) * 0.05)
          const off = (k - 3) * w * thick * 0.16
          ctx.beginPath()
          ctx.moveTo(w * (0.06 + k * 0.012), h * y + off)
          ctx.quadraticCurveTo(w * 0.5, h * (y + tilt) + off, w * (0.94 - (k % 4) * 0.03), h * (y + tilt * 0.4) + off)
          ctx.stroke()
        }
      }
    },
  },
  {
    id: 'rock', name: 'Rock', font: "'Metal Mania', Impact, sans-serif", weight: 400, uppercase: true, listAlign: 'center',
    colors: ['#ffffff', '#e01e2b', '#bdbdbd'], base: '#070707',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.5, h * 1.02, w * 1.1, 'rgba(200,20,30,0.5)')
      glow(ctx, w * 0.5, -h * 0.02, w * 0.7, 'rgba(255,255,255,0.10)')
    },
  },
  {
    id: 'bubblegum', name: 'Bubblegum pink', font: 'Pacifico, cursive', weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#ffffff', '#fff27a', '#ffd6ec'], base: '#ff3d9a',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.9, h * 0.1, w * 0.8, 'rgba(255,255,255,0.35)')
      glow(ctx, w * 0.05, h * 0.9, w * 0.9, 'rgba(160,30,200,0.30)')
    },
  },
  {
    id: 'pastel', name: 'Soft pastel', font: "'Dancing Script', cursive", weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#5b4a78', '#b0527e', '#3f7c85'], base: '#f3e3f5',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.15, h * 0.15, w * 0.9, 'rgba(255,200,220,0.8)')
      glow(ctx, w * 0.9, h * 0.55, w * 0.9, 'rgba(190,225,255,0.8)')
      glow(ctx, w * 0.2, h * 0.95, w * 0.8, 'rgba(255,240,190,0.7)')
    },
  },
  {
    id: 'comic', name: 'Comic', font: 'Bangers, Impact, sans-serif', weight: 400, uppercase: true, listAlign: 'center',
    colors: ['#111111', '#d81e2c', '#1746c9'], base: '#ffd92e',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      // Halftone dots, bigger toward the bottom.
      ctx.fillStyle = 'rgba(0,0,0,0.10)'
      const step = w / 22
      for (let y = 0, row = 0; y < h + step; y += step, row++) {
        const r = (step / 2) * 0.75 * (y / h)
        for (let x = row % 2 ? step / 2 : 0; x < w + step; x += step) {
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    },
  },
  {
    id: 'arcade', name: 'Retro arcade', font: "'Press Start 2P', monospace", weight: 400, uppercase: true, listAlign: 'left',
    colors: ['#39ff88', '#ff4fd8', '#ffe94a', '#4fd8ff'], base: '#140a2e',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      ctx.fillStyle = 'rgba(255,255,255,0.045)'
      const line = Math.max(2, h / 350)
      for (let y = 0; y < h; y += line * 3) ctx.fillRect(0, y, w, line)
      glow(ctx, w * 0.5, h * 1.05, w, 'rgba(255,79,216,0.35)')
    },
  },
  {
    id: 'terminal', name: 'Terminal', font: 'VT323, monospace', weight: 400, uppercase: false, listAlign: 'left',
    colors: ['#3dff6e'], base: '#020a04',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.5, h * 0.5, Math.max(w, h) * 0.7, 'rgba(40,200,90,0.14)')
    },
  },
  {
    id: 'sunset', name: 'Sunset', font: 'Righteous, system-ui, sans-serif', weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#ffffff', '#ffe2a8'], base: '#ff7a3d',
    background: (ctx, w, h, base, custom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, custom ? base : '#2b1055')
      g.addColorStop(0.55, custom ? base : '#d6336c')
      g.addColorStop(1, custom ? '#000000' : '#ff9f1c')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      glow(ctx, w * 0.5, h * 0.82, w * 0.75, 'rgba(255,230,150,0.75)')
    },
  },
  {
    id: 'ocean', name: 'Ocean', font: SANS, weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#ffffff', '#9be8ff'], base: '#06405f',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.5, -h * 0.05, w * 1.2, 'rgba(80,220,255,0.45)')
      ctx.strokeStyle = 'rgba(255,255,255,0.10)'
      ctx.lineWidth = Math.max(2, w / 300)
      for (let i = 0; i < 7; i++) {
        const y = h * (0.3 + i * 0.1)
        ctx.beginPath()
        for (let x = 0; x <= w; x += w / 40) ctx.lineTo(x, y + Math.sin(x / (w / 12) + i) * h * 0.008)
        ctx.stroke()
      }
    },
  },
  {
    id: 'forest', name: 'Forest', font: SERIF, weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#f0ead2', '#a7c957'], base: '#12301f',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.8, h * 0.1, w, 'rgba(167,201,87,0.25)')
      glow(ctx, w * 0.1, h * 0.95, w, 'rgba(0,0,0,0.45)')
    },
  },
  {
    id: 'chalk', name: 'Chalkboard', font: "'Fredericka the Great', Georgia, serif", weight: 400, uppercase: false, listAlign: 'center',
    colors: ['#f5f5ef', '#ffe08a', '#ffb3c1'], base: '#243b33',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      // Faint wiped-chalk smudges.
      glow(ctx, w * 0.25, h * 0.3, w * 0.7, 'rgba(255,255,255,0.07)')
      glow(ctx, w * 0.8, h * 0.7, w * 0.8, 'rgba(255,255,255,0.06)')
    },
  },
  {
    id: 'gold', name: 'Black and gold', font: "'Playfair Display', Georgia, serif", weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#e7c873', '#f6e7b4'], base: '#0b0b0b',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.5, h * 0.5, Math.max(w, h) * 0.6, 'rgba(231,200,115,0.12)')
    },
  },
  {
    id: 'space', name: 'Night sky', font: "'Space Grotesk', system-ui, sans-serif", weight: 700, uppercase: false, listAlign: 'center',
    colors: ['#ffffff', '#b9c7ff'], base: '#05060f',
    background: (ctx, w, h, base) => {
      fill(ctx, w, h, base)
      glow(ctx, w * 0.2, h * 0.25, w * 0.9, 'rgba(90,70,200,0.35)')
      glow(ctx, w * 0.9, h * 0.8, w * 0.8, 'rgba(30,120,200,0.25)')
      // Stars at fixed made-up positions, so the sky is the same every time.
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 140; i++) {
        const x = ((i * 7919) % 1000) / 1000
        const y = ((i * 6007 + 131) % 1000) / 1000
        ctx.globalAlpha = 0.3 + ((i * 37) % 70) / 100
        ctx.beginPath()
        ctx.arc(x * w, y * h, (w / 900) * (1 + (i % 4)), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    },
  },
]

export const styleById = (id: string): Style => STYLES.find((s) => s.id === id) ?? STYLES[0]!
