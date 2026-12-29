import { useEffect, useMemo, useRef, useState } from 'react'
import { DEVICES } from './engine/devices'
import { render, safeArea } from './engine/render'
import { STYLES } from './engine/styles'
import { MAX_GOALS, type DeviceId, type Goal, type LayoutId, type PrivacyId, type WallpaperSpec } from './engine/types'

const STORAGE_KEY = 'goalpaper.v1'
const LAYOUTS: { id: LayoutId; name: string; hint: string }[] = [
  { id: 'list', name: 'List', hint: 'One under another' },
  { id: 'scatter', name: 'Scattered', hint: 'Placed for you' },
  { id: 'free', name: 'Place it myself', hint: 'Drag each goal' },
]
const PRIVACY: { id: PrivacyId; name: string; hint: string }[] = [
  { id: 'off', name: 'Show my goals', hint: 'Written in full' },
  { id: 'initials', name: 'Initials only', hint: '"Move to Germany" becomes MTG' },
  { id: 'code', name: 'My code words', hint: 'A secret word per goal' },
]
const START: WallpaperSpec = { styleId: 'neon', layout: 'scatter', privacy: 'off', goals: [{ text: '' }], accent: '#ffc454', seed: 7 }

function load(): WallpaperSpec {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...START, ...(JSON.parse(raw) as WallpaperSpec) }
  } catch {
    /* storage can be unavailable; start fresh */
  }
  return START
}

function Choice<T extends string>({ value, options, onChange }: { value: T; options: { id: T; name: string; hint?: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)} aria-pressed={value === o.id}
          className={`rounded-xl border px-3 py-2 text-left text-sm transition ${value === o.id ? 'border-white bg-white text-black' : 'border-white/15 bg-white/5 hover:border-white/40'}`}>
          <span className="block font-semibold">{o.name}</span>
          {o.hint && <span className={`block text-xs ${value === o.id ? 'text-black/60' : 'text-white/50'}`}>{o.hint}</span>}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const [spec, setSpec] = useState<WallpaperSpec>(load)
  const [device, setDevice] = useState<DeviceId>('iphone')
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null)
  const [fontsReady, setFontsReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dragging = useRef<number | null>(null)
  const d = DEVICES[device]
  const update = (patch: Partial<WallpaperSpec>) => setSpec((s) => ({ ...s, ...patch }))
  const goals = useMemo(() => spec.goals.filter((g) => g.text.trim()), [spec.goals])
  const drawn: WallpaperSpec = useMemo(() => ({ ...spec, goals, photo: photo ? (spec.photo ?? { dim: 0.45 }) : undefined }), [spec, goals, photo])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...spec, photo: undefined })) } catch { /* ignore */ }
  }, [spec])

  // The bundled fonts load after the page; draw again once they are in.
  useEffect(() => {
    void Promise.all([document.fonts.load("400 40px Anton"), document.fonts.load("400 40px 'Archivo Black'")]).then(() => setFontsReady(true))
  }, [])

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    c.width = d.width
    c.height = d.height
    render(ctx, drawn, device, d.width, d.height, photo ?? undefined)
  }, [drawn, device, d, photo, fontsReady])

  const setGoal = (i: number, patch: Partial<Goal>) => update({ goals: spec.goals.map((g, n) => (n === i ? { ...g, ...patch } : g)) })
  const addGoal = () => spec.goals.length < MAX_GOALS && update({ goals: [...spec.goals, { text: '' }] })
  const removeGoal = (i: number) => update({ goals: spec.goals.length > 1 ? spec.goals.filter((_, n) => n !== i) : [{ text: '' }], positions: undefined })

  const pickPhoto = (file: File | undefined) => {
    if (!file) return
    const img = new Image()
    img.onload = () => { setPhoto(img); update({ photo: spec.photo ?? { dim: 0.45 } }) }
    img.src = URL.createObjectURL(file)
  }

  const download = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `goalpaper-${device}.png`
      a.click()
      URL.revokeObjectURL(a.href)
    }, 'image/png')
  }

  // Dragging in the "Place it myself" layout: positions are stored as fractions of the safe area.
  const pointerAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * d.width
    const y = ((e.clientY - r.top) / r.height) * d.height
    const a = safeArea(device, d.width, d.height)
    return { x: Math.min(1, Math.max(0, (x - a.x) / a.width)), y: Math.min(1, Math.max(0, (y - a.y) / a.height)) }
  }
  const currentPositions = () => {
    const n = goals.length
    return Array.from({ length: n }, (_, i) => spec.positions?.[i] ?? { x: 0.5, y: (i + 0.5) / n })
  }
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (spec.layout !== 'free' || goals.length === 0) return
    const p = pointerAt(e)
    const pos = currentPositions()
    let best = 0
    pos.forEach((q, i) => { if (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(pos[best]!.x - p.x, pos[best]!.y - p.y)) best = i })
    dragging.current = best
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragging.current === null) return
    const pos = currentPositions()
    pos[dragging.current] = pointerAt(e)
    update({ positions: pos })
  }

  const label = 'mb-2 block text-xs font-semibold uppercase tracking-wide text-white/50'
  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-5 md:grid-cols-[1fr_320px] md:p-10">
      <section className="space-y-7">
        <header>
          <h1 className="text-3xl font-bold">Goalpaper</h1>
          <p className="mt-1 text-white/60">Your goals, on your wallpaper. Nothing you type leaves this device.</p>
        </header>

        <div>
          <span className={label}>Your goals (up to {MAX_GOALS})</span>
          <div className="space-y-2">
            {spec.goals.map((g, i) => (
              <div key={i} className="flex gap-2">
                <input value={g.text} onChange={(e) => setGoal(i, { text: e.target.value })} maxLength={40} placeholder={`Goal ${i + 1}`} aria-label={`Goal ${i + 1}`}
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none focus:border-white/60" />
                {spec.privacy === 'code' && (
                  <input value={g.code ?? ''} onChange={(e) => setGoal(i, { code: e.target.value })} maxLength={20} placeholder="Code word" aria-label={`Code word for goal ${i + 1}`}
                    className="w-32 rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none focus:border-white/60" />
                )}
                <button type="button" onClick={() => removeGoal(i)} aria-label={`Remove goal ${i + 1}`} className="rounded-xl border border-white/15 px-3 text-white/60 hover:border-white/40">×</button>
              </div>
            ))}
          </div>
          {spec.goals.length < MAX_GOALS && <button type="button" onClick={addGoal} className="mt-2 text-sm text-white/70 underline underline-offset-4">Add a goal</button>}
        </div>

        <div><span className={label}>Style</span><Choice value={spec.styleId} options={STYLES.map((s) => ({ id: s.id, name: s.name }))} onChange={(styleId) => update({ styleId })} /></div>
        <div>
          <span className={label}>Layout</span>
          <Choice value={spec.layout} options={LAYOUTS} onChange={(layout) => update({ layout })} />
          {spec.layout === 'scatter' && <button type="button" onClick={() => update({ seed: Math.floor(Math.random() * 1e9) })} className="mt-3 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black">Shuffle</button>}
          {spec.layout === 'free' && <p className="mt-2 text-sm text-white/50">Drag the goals on the preview to move them.</p>}
        </div>
        <div><span className={label}>Privacy</span><Choice value={spec.privacy} options={PRIVACY} onChange={(privacy) => update({ privacy })} /></div>

        <div className="flex flex-wrap items-end gap-6">
          <label><span className={label}>Colour</span><input type="color" value={spec.accent} onChange={(e) => update({ accent: e.target.value })} className="h-10 w-16 cursor-pointer rounded-lg border border-white/15 bg-transparent" /></label>
          <div>
            <span className={label}>Background photo</span>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm hover:border-white/40">
                {photo ? 'Change photo' : 'Add a photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              {photo && <button type="button" onClick={() => { setPhoto(null); update({ photo: undefined }) }} className="text-sm text-white/60 underline underline-offset-4">Remove</button>}
            </div>
          </div>
          {photo && (
            <label className="min-w-40 flex-1"><span className={label}>Darken photo</span>
              <input type="range" min={0} max={0.85} step={0.05} value={spec.photo?.dim ?? 0.45} onChange={(e) => update({ photo: { dim: Number(e.target.value) } })} className="w-full" />
            </label>
          )}
        </div>
      </section>

      <aside className="space-y-4 md:sticky md:top-10 md:self-start">
        <Choice value={device} options={Object.values(DEVICES).map((x) => ({ id: x.id, name: x.name }))} onChange={setDevice} />
        <canvas ref={canvas} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (dragging.current = null)} onPointerCancel={() => (dragging.current = null)}
          className={`w-full rounded-3xl border border-white/10 ${spec.layout === 'free' ? 'cursor-grab touch-none' : ''}`} style={{ aspectRatio: `${d.width} / ${d.height}` }} aria-label="Wallpaper preview" />
        <button type="button" onClick={download} disabled={goals.length === 0} className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-black disabled:opacity-40">Download for {d.name}</button>
        <p className="text-center text-xs text-white/40">{d.width} × {d.height} pixels</p>
      </aside>
    </main>
  )
}
