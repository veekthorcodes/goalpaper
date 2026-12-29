import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, ImagePlus, Moon, Plus, RotateCcw, Shuffle, Sun, X } from 'lucide-react'
import { DEVICES } from './engine/devices'
import { FONTS } from './engine/fonts'
import { send } from './feedback'
import { Saved } from './Saved'
import { render } from './engine/render'
import { STYLES, styleById } from './engine/styles'
import { MAX_GOALS, type DeviceId, type Goal, type LayoutId, type PrivacyId, type WallpaperSpec } from './engine/types'

const STORAGE_KEY = 'goalpaper.v1'
const THEME_KEY = 'goalpaper.theme'
const SAVES_KEY = 'goalpaper.saves'
// True on phones and tablets whose browser can hand a picture to the share sheet.
const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches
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
  { id: 'poster', name: 'Poster (fills the screen)', hint: 'Big type, edge to edge' },
  { id: 'bottom', name: 'Big at the bottom', hint: 'Leaves the top clear' },
  { id: 'list', name: 'List', hint: 'One under another' },
  { id: 'hero', name: 'One big goal', hint: 'First goal large' },
  { id: 'zigzag', name: 'Left and right', hint: 'Edge to edge in turn' },
  { id: 'columns', name: 'Standing columns', hint: 'Each goal on its side' },
  { id: 'border', name: 'Around the edges', hint: 'A frame of words' },
  { id: 'ring', name: 'Circle', hint: 'Around a ring' },
  { id: 'corners', name: 'Corners', hint: 'One in each corner' },
  { id: 'scatter', name: 'Scattered', hint: 'Shuffle until you like it' },
]
const PRIVACY: { id: PrivacyId; name: string; hint: string }[] = [
  { id: 'off', name: 'Show my goals', hint: 'Written in full' },
  { id: 'initials', name: 'Initials only', hint: '"Move to Germany" becomes MTG' },
  { id: 'code', name: 'My code words', hint: 'A secret word per goal' },
]
const START: WallpaperSpec = { styleId: 'block', layout: 'poster', privacy: 'off', goals: [{ text: '' }], accent: '#ffc454', seed: 7 }

function load(): WallpaperSpec {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = { ...START, ...(JSON.parse(raw) as WallpaperSpec) }
      // Hand placement was removed; anything saved with it becomes scattered.
      if (!LAYOUTS.some((l) => l.id === saved.layout)) saved.layout = 'poster'
      return saved
    }
  } catch {
    /* storage can be unavailable; start fresh */
  }
  return START
}

// 16px text: iPhones zoom the whole page in when you tap a field with smaller text, and then it scrolls sideways.
const FIELD = 'h-11 w-full rounded-md border border-[var(--line)] bg-[var(--field)] px-3 text-base outline-none focus:border-[var(--line-strong)]'
const LABEL = 'mb-2 block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]'

/** A colour picker that shows the style's own colour until the user picks one, with a way back. */
function ColourField({ label, value, fallback, onChange }: { label: string; value: string | undefined; fallback: string; onChange: (v: string | undefined) => void }) {
  return (
    <div className="min-w-0">
      <span className={LABEL}>{label}</span>
      <div className="flex gap-2">
        <input type="color" value={value ?? fallback} onChange={(e) => onChange(e.target.value)} aria-label={label} className={`${FIELD} min-w-0 cursor-pointer p-1`} />
        {value && <button type="button" onClick={() => onChange(undefined)} aria-label={`Use the style's ${label.toLowerCase()}`} title="Back to the style's own colour" className="h-11 shrink-0 rounded-md border border-[var(--line)] grid w-11 place-items-center text-[var(--muted)] hover:border-[var(--line-strong)]"><RotateCcw size={16} /></button>}
      </div>
    </div>
  )
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm"><span className="text-[var(--muted)]">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </label>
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
  const [theme, setTheme] = useState<Theme>(startTheme)
  const [saved, setSaved] = useState<{ first: boolean } | null>(null)
  const [toast, setToast] = useState(false)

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
    const all = ["400 40px Anton", "400 40px 'Archivo Black'", ...FONTS.map((f) => `${f.weight} 40px ${f.family}`)]
    void Promise.all(all.map((f) => document.fonts.load(f))).then(() => setFontsReady(true))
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
  const removeGoal = (i: number) => update({ goals: spec.goals.length > 1 ? spec.goals.filter((_, n) => n !== i) : [{ text: '' }] })

  const pickPhoto = (file: File | undefined) => {
    if (!file) return
    const img = new Image()
    img.onload = () => { setPhoto(img); update({ photo: { dim: spec.photo?.dim ?? 0.45 } }) }
    img.src = URL.createObjectURL(file)
  }

  // Phones: open the share sheet with the picture, where "Save Image" puts it in Photos.
  // A website cannot write to the photo library by itself, so this is the shortest route there.
  // Computers, and phones that cannot share files, get a normal download.
  const choices = { style: spec.styleId, layout: spec.layout, font: spec.fontId ?? 'style', screen: device, photo: Boolean(photo) }
  const download = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return
      const name = `goalpaper-${device}.jpg`
      const file = new File([blob], name, { type: 'image/jpeg' })
      // Remember that a wallpaper was made (on this device only) and count the choices, never the goals.
      let before = 0
      try { before = Number(localStorage.getItem(SAVES_KEY) ?? 0); localStorage.setItem(SAVES_KEY, String(before + 1)) } catch { /* ignore */ }
      send({ ...choices, kind: 'saved' })
      // The celebration and the feedback form are for the first wallpaper only. After that, a short note.
      const done = () => {
        if (before === 0) return setSaved({ first: true })
        setToast(true)
        window.setTimeout(() => setToast(false), 3500)
      }
      if (canShare && navigator.canShare?.({ files: [file] })) {
        navigator.share({ files: [file] }).then(done).catch(() => { /* closed without saving */ })
        return
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = name
      a.click()
      URL.revokeObjectURL(a.href)
      done()
    }, 'image/jpeg', 0.94) // JPEG: grain and photos make PNG files several times larger and slow to save
  }

  const ph = spec.photo ?? { dim: 0.45 }
  const label = LABEL
  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-5 md:grid-cols-[1fr_320px] md:p-10">
      <section className="space-y-7">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold"><img src="/favicon.svg" alt="" width={32} height={32} />Goalpaper</h1>
            <p className="mt-1 text-[var(--muted)]">Your goals, on your wallpaper. Nothing you type leaves this device.</p>
          </div>
          <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-[var(--line)] hover:border-[var(--line-strong)]">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        </header>

        <div>
          <span className={label}>Your goals (up to {MAX_GOALS})</span>
          <div className="space-y-2">
            {spec.goals.map((g, i) => (
              <div key={i} className="flex gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <input value={g.text} onChange={(e) => setGoal(i, { text: e.target.value })} maxLength={40} placeholder={`Goal ${i + 1}`} aria-label={`Goal ${i + 1}`} className={FIELD} />
                  {spec.privacy === 'code' && (
                    <input value={g.code ?? ''} onChange={(e) => setGoal(i, { code: e.target.value })} maxLength={20} placeholder={`Code word for goal ${i + 1}`} aria-label={`Code word for goal ${i + 1}`} className={`${FIELD} border-dashed`} />
                  )}
                </div>
                <button type="button" onClick={() => removeGoal(i)} aria-label={`Remove goal ${i + 1}`} className="h-11 shrink-0 rounded-md border border-[var(--line)] grid w-11 place-items-center text-[var(--muted)] hover:border-[var(--line-strong)]"><X size={16} /></button>
              </div>
            ))}
          </div>
          {spec.privacy === 'code' && <p className="mt-2 text-sm text-[var(--muted)]">Type a code word under each goal. The wallpaper shows the code word, and only you know what it stands for.</p>}
          {spec.goals.length < MAX_GOALS && <button type="button" onClick={addGoal} className="mt-2 flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--fg)]"><Plus size={16} />Add a goal</button>}
        </div>

        <label className="block">
          <span className={label}>Small heading (optional)</span>
          <input value={spec.title ?? ''} onChange={(e) => update({ title: e.target.value })} maxLength={24} placeholder="For example: 2027" className={FIELD} />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Style" value={spec.styleId} options={STYLES.map((x) => ({ id: x.id, name: x.name }))} onChange={(styleId) => update({ styleId })} />
          <Select label="Layout" value={spec.layout} options={LAYOUTS.map((x) => ({ id: x.id, name: x.name }))} onChange={(layout) => update({ layout })} />
          <Select label="Privacy" value={spec.privacy} options={PRIVACY.map((x) => ({ id: x.id, name: x.name }))} onChange={(privacy) => update({ privacy })} />
          <Select label="Screen" value={device} options={Object.values(DEVICES).map((x) => ({ id: x.id, name: x.name }))} onChange={setDevice} />
          <div className="col-span-2"><Select label="Font" value={spec.fontId ?? ''} options={[{ id: '', name: "The style's own font" }, ...FONTS.map((f) => ({ id: f.id, name: f.name }))]} onChange={(fontId) => update({ fontId: fontId || undefined })} /></div>
          <ColourField label="Background colour" value={spec.backgroundColor} fallback={styleById(spec.styleId).base} onChange={(backgroundColor) => update({ backgroundColor })} />
          <ColourField label="Text colour" value={spec.textColor} fallback="#ffffff" onChange={(textColor) => update({ textColor })} />
          <div className="col-span-2">
            <span className={label}>Background photo</span>
            <div className="flex gap-2">
              <label className={`${FIELD} flex cursor-pointer items-center justify-center gap-2 hover:border-[var(--line-strong)]`}>
                <ImagePlus size={16} />{photo ? 'Change photo' : 'Add a photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              {photo && <button type="button" onClick={() => { setPhoto(null); update({ photo: undefined }) }} aria-label="Remove photo" className="h-11 shrink-0 rounded-md border border-[var(--line)] grid w-11 place-items-center text-[var(--muted)] hover:border-[var(--line-strong)]"><X size={16} /></button>}
            </div>
          </div>
        </div>
        {spec.privacy !== 'off' && <p className="-mt-3 text-sm text-[var(--muted)]">{PRIVACY.find((x) => x.id === spec.privacy)?.hint}</p>}
        {photo && (
          <div className="space-y-3 rounded-md border border-[var(--line)] bg-[var(--field)] p-3">
            <p className="text-sm text-[var(--muted)]">Choose the part of the photo to show. Zoom in, then slide it across or up and down.</p>
            <Slider label="Zoom" min={1} max={4} step={0.05} value={ph.zoom ?? 1} onChange={(zoom) => update({ photo: { ...ph, zoom } })} />
            <Slider label="Left to right" min={0} max={1} step={0.01} value={ph.x ?? 0.5} onChange={(x) => update({ photo: { ...ph, x } })} />
            <Slider label="Top to bottom" min={0} max={1} step={0.01} value={ph.y ?? 0.5} onChange={(y) => update({ photo: { ...ph, y } })} />
            <Slider label="How visible the photo is (the rest is your background colour)" min={0} max={1} step={0.05} value={1 - ph.dim} onChange={(v) => update({ photo: { ...ph, dim: 1 - v } })} />
          </div>
        )}

        {spec.layout === 'scatter' && <button type="button" onClick={() => update({ seed: Math.floor(Math.random() * 1e9) })} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--solid)] px-4 text-sm font-semibold text-[var(--solid-fg)]"><Shuffle size={16} />Shuffle</button>}
      </section>

      {/* On phones the preview sticks to the top while you scroll the controls; the size choice and download sit at the bottom. */}
      <aside className="max-md:contents space-y-4 md:sticky md:top-10 md:self-start">
        <div className="max-md:sticky max-md:top-0 max-md:z-10 max-md:order-first max-md:-mx-5 max-md:bg-[var(--bg)] max-md:px-5 max-md:py-3">
          <canvas ref={canvas} className="mx-auto max-h-[38vh] rounded-lg border border-[var(--line)] md:max-h-none md:w-full" style={{ aspectRatio: `${d.width} / ${d.height}` }} aria-label="Wallpaper preview" />
        </div>
        <button type="button" onClick={download} disabled={goals.length === 0} className="flex w-full items-center justify-center gap-2 rounded-md bg-[var(--solid)] px-4 py-3 font-semibold text-[var(--solid-fg)] disabled:opacity-40"><Download size={18} />{canShare ? 'Save wallpaper' : `Download for ${d.name}`}</button>
        {canShare && <p className="text-center text-sm text-[var(--muted)]">Then tap "Save Image" to put it in your Photos.</p>}
        <p className="text-center text-xs text-[var(--muted)]">{d.width} × {d.height} pixels</p>
      </aside>
      {toast && <div role="status" className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-md items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm font-semibold shadow-lg"><Check size={18} className="text-[#39c46a]" />Nice one. Your wallpaper is ready.</div>}
      {saved && <Saved first={saved.first} phone={canShare} choices={choices} onClose={() => setSaved(null)} />}
    </main>
  )
}
