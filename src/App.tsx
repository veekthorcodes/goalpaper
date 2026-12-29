import { useEffect, useMemo, useRef, useState } from 'react'
import { DEVICES } from './engine/devices'
import { render, safeArea } from './engine/render'
import { STYLES, styleById } from './engine/styles'
import { MAX_GOALS, type DeviceId, type FreePosition, type Goal, type LayoutId, type PrivacyId, type WallpaperSpec } from './engine/types'

const STORAGE_KEY = 'goalpaper.v1'
const THEME_KEY = 'goalpaper.theme'
type Theme = 'light' | 'dark'

function startTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* ignore */
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}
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

const FIELD = 'h-11 w-full rounded-md border border-[var(--line)] bg-[var(--field)] px-3 text-sm outline-none focus:border-[var(--line-strong)]'
const LABEL = 'mb-2 block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]'

/** A colour picker that shows the style's own colour until the user picks one, with a way back. */
function ColourField({ label, value, fallback, onChange }: { label: string; value: string | undefined; fallback: string; onChange: (v: string | undefined) => void }) {
  return (
    <div className="min-w-0">
      <span className={LABEL}>{label}</span>
      <div className="flex gap-2">
        <input type="color" value={value ?? fallback} onChange={(e) => onChange(e.target.value)} aria-label={label} className={`${FIELD} min-w-0 cursor-pointer p-1`} />
        {value && <button type="button" onClick={() => onChange(undefined)} aria-label={`Use the style's ${label.toLowerCase()}`} title="Back to the style's own colour" className="h-11 shrink-0 rounded-md border border-[var(--line)] px-3 text-[var(--muted)] hover:border-[var(--line-strong)]">×</button>}
      </div>
    </div>
  )
}

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; name: string; hint?: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block min-w-0">
      <span className={LABEL}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={`${FIELD} appearance-none bg-[var(--field-solid)] pr-8`}
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%23888'%3E%3Cpath d='M5 7l5 6 5-6z'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.6rem center', backgroundSize: '1rem' }}>
        {options.map((o) => <option key={o.id} value={o.id}>{o.hint ? `${o.name} (${o.hint})` : o.name}</option>)}
      </select>
    </label>
  )
}

export default function App() {
  const [spec, setSpec] = useState<WallpaperSpec>(load)
  const [device, setDevice] = useState<DeviceId>('iphone')
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null)
  const [fontsReady, setFontsReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dragging = useRef<number | null>(null)
  const [selected, setSelected] = useState(0)
  const [moving, setMoving] = useState(false)
  const [theme, setTheme] = useState<Theme>(startTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
  }, [theme])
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
  const currentPositions = (): FreePosition[] => {
    const n = goals.length
    return Array.from({ length: n }, (_, i) => spec.positions?.[i] ?? { x: 0.5, y: (i + 0.5) / n })
  }
  const setPosition = (i: number, patch: Partial<FreePosition>) => {
    const pos = currentPositions()
    if (!pos[i]) return
    pos[i] = { ...pos[i], ...patch }
    update({ positions: pos })
  }
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (spec.layout !== 'free' || !moving || goals.length === 0) return
    const p = pointerAt(e)
    const pos = currentPositions()
    let best = 0
    pos.forEach((q, i) => { if (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(pos[best]!.x - p.x, pos[best]!.y - p.y)) best = i })
    dragging.current = best
    setSelected(best)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragging.current === null) return
    setPosition(dragging.current, pointerAt(e))
  }
  const sel = Math.min(selected, Math.max(0, goals.length - 1))
  const selPos = currentPositions()[sel]

  const label = LABEL
  const canMove = spec.layout === 'free' && moving
  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-5 md:grid-cols-[1fr_320px] md:p-10">
      <section className="space-y-7">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Goalpaper</h1>
            <p className="mt-1 text-[var(--muted)]">Your goals, on your wallpaper. Nothing you type leaves this device.</p>
          </div>
          <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="h-11 shrink-0 rounded-md border border-[var(--line)] px-3 text-sm hover:border-[var(--line-strong)]">{theme === 'dark' ? 'Light' : 'Dark'}</button>
        </header>

        <div>
          <span className={label}>Your goals (up to {MAX_GOALS})</span>
          <div className="space-y-2">
            {spec.goals.map((g, i) => (
              <div key={i} className="flex gap-2">
                <input value={g.text} onChange={(e) => setGoal(i, { text: e.target.value })} maxLength={40} placeholder={`Goal ${i + 1}`} aria-label={`Goal ${i + 1}`}
                  className="min-w-0 flex-1 rounded-md border border-[var(--line)] bg-[var(--field)] px-3 py-2 outline-none focus:border-[var(--line-strong)]" />
                {spec.privacy === 'code' && (
                  <input value={g.code ?? ''} onChange={(e) => setGoal(i, { code: e.target.value })} maxLength={20} placeholder="Code word" aria-label={`Code word for goal ${i + 1}`}
                    className="w-32 rounded-md border border-[var(--line)] bg-[var(--field)] px-3 py-2 outline-none focus:border-[var(--line-strong)]" />
                )}
                <button type="button" onClick={() => removeGoal(i)} aria-label={`Remove goal ${i + 1}`} className="rounded-md border border-[var(--line)] px-3 text-[var(--muted)] hover:border-[var(--line-strong)]">×</button>
              </div>
            ))}
          </div>
          {spec.goals.length < MAX_GOALS && <button type="button" onClick={addGoal} className="mt-2 text-sm text-[var(--muted)] underline underline-offset-4">Add a goal</button>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Style" value={spec.styleId} options={STYLES.map((x) => ({ id: x.id, name: x.name }))} onChange={(styleId) => update({ styleId })} />
          <Select label="Layout" value={spec.layout} options={LAYOUTS.map((x) => ({ id: x.id, name: x.name }))} onChange={(layout) => { update({ layout }); setMoving(false) }} />
          <Select label="Privacy" value={spec.privacy} options={PRIVACY.map((x) => ({ id: x.id, name: x.name }))} onChange={(privacy) => update({ privacy })} />
          <Select label="Screen" value={device} options={Object.values(DEVICES).map((x) => ({ id: x.id, name: x.name }))} onChange={setDevice} />
          <ColourField label="Background colour" value={spec.backgroundColor} fallback={styleById(spec.styleId).base} onChange={(backgroundColor) => update({ backgroundColor })} />
          <ColourField label="Text colour" value={spec.textColor} fallback="#ffffff" onChange={(textColor) => update({ textColor })} />
          <div className="col-span-2">
            <span className={label}>Background photo</span>
            <div className="flex gap-2">
              <label className={`${FIELD} flex cursor-pointer items-center justify-center hover:border-[var(--line-strong)]`}>
                {photo ? 'Change photo' : 'Add a photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              {photo && <button type="button" onClick={() => { setPhoto(null); update({ photo: undefined }) }} aria-label="Remove photo" className="h-11 shrink-0 rounded-md border border-[var(--line)] px-3 text-[var(--muted)] hover:border-[var(--line-strong)]">×</button>}
            </div>
          </div>
        </div>
        {spec.privacy !== 'off' && <p className="-mt-3 text-sm text-[var(--muted)]">{PRIVACY.find((x) => x.id === spec.privacy)?.hint}</p>}
        {photo && (
          <label className="block"><span className={label}>Shade over the photo (uses the background colour)</span>
            <input type="range" min={0} max={0.85} step={0.05} value={spec.photo?.dim ?? 0.45} onChange={(e) => update({ photo: { dim: Number(e.target.value) } })} className="w-full" />
          </label>
        )}

        {spec.layout === 'scatter' && <button type="button" onClick={() => update({ seed: Math.floor(Math.random() * 1e9) })} className="h-11 w-full rounded-md bg-[var(--solid)] px-4 text-sm font-semibold text-[var(--solid-fg)]">Shuffle</button>}
        {spec.layout === 'free' && goals.length > 0 && selPos && (
          <div className="space-y-3 rounded-md border border-[var(--line)] bg-[var(--field)] p-3">
            <button type="button" onClick={() => setMoving((m) => !m)} aria-pressed={moving}
              className={`h-11 w-full rounded-md text-sm font-semibold ${moving ? 'bg-[#ffc454] text-black' : 'bg-[var(--solid)] text-[var(--solid-fg)]'}`}>{moving ? 'Done moving' : 'Move goals'}</button>
            <p className="text-sm text-[var(--muted)]">{moving ? 'Drag a goal on the preview. Press Done moving to scroll the page again.' : 'Press Move goals, then drag them on the preview. Pick one below to turn or resize it.'}</p>
            <div className="flex flex-wrap gap-2">
              {goals.map((g, i) => (
                <button key={i} type="button" onClick={() => setSelected(i)} aria-pressed={sel === i}
                  className={`max-w-40 truncate rounded-md border px-3 py-1 text-sm ${sel === i ? 'border-[var(--solid)] bg-[var(--solid)] text-[var(--solid-fg)]' : 'border-[var(--line)] hover:border-[var(--line-strong)]'}`}>{g.text}</button>
              ))}
            </div>
            <label className="block text-sm"><span className="flex justify-between text-[var(--muted)]"><span>Turn</span><span>{Math.round(selPos.rotation ?? 0)}°</span></span>
              <input type="range" min={-180} max={180} step={1} value={selPos.rotation ?? 0} onChange={(e) => setPosition(sel, { rotation: Number(e.target.value) })} className="w-full" aria-label="Turn the selected goal" />
            </label>
            <label className="block text-sm"><span className="flex justify-between text-[var(--muted)]"><span>Size</span><span>{Math.round((selPos.scale ?? 1) * 100)}%</span></span>
              <input type="range" min={0.4} max={3} step={0.05} value={selPos.scale ?? 1} onChange={(e) => setPosition(sel, { scale: Number(e.target.value) })} className="w-full" aria-label="Resize the selected goal" />
            </label>
            <div className="flex gap-2">
              {[-90, 0, 90, 180].map((r) => <button key={r} type="button" onClick={() => setPosition(sel, { rotation: r })} className="rounded-md border border-[var(--line)] px-3 py-1 text-sm hover:border-[var(--line-strong)]">{r}°</button>)}
              <button type="button" onClick={() => update({ positions: undefined })} className="ml-auto text-sm text-[var(--muted)] underline underline-offset-4">Reset all</button>
            </div>
          </div>
        )}
      </section>

      {/* On phones the preview sticks to the top while you scroll the controls; the size choice and download sit at the bottom. */}
      <aside className="max-md:contents space-y-4 md:sticky md:top-10 md:self-start">
        <div className="max-md:sticky max-md:top-0 max-md:z-10 max-md:order-first max-md:-mx-5 max-md:bg-[var(--bg)] max-md:px-5 max-md:py-3">
          <canvas ref={canvas} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (dragging.current = null)} onPointerCancel={() => (dragging.current = null)}
          className={`mx-auto max-h-[38vh] rounded-lg border border-[var(--line)] md:max-h-none md:w-full ${canMove ? 'cursor-grab touch-none ring-2 ring-[#ffc454]' : ''}`} style={{ aspectRatio: `${d.width} / ${d.height}` }} aria-label="Wallpaper preview" />
        </div>
        <button type="button" onClick={download} disabled={goals.length === 0} className="w-full rounded-md bg-[var(--solid)] px-4 py-3 font-semibold text-[var(--solid-fg)] disabled:opacity-40">Download for {d.name}</button>
        <p className="text-center text-xs text-[var(--muted)]">{d.width} × {d.height} pixels</p>
      </aside>
    </main>
  )
}
