import { PartyPopper, Send, Star, X } from 'lucide-react'
import { useState } from 'react'
import { feedbackOn, send, type EventRow } from './feedback'

const PIECES = ['#ffc454', '#ff4fd8', '#4fd8ff', '#39ff88', '#ffffff', '#f05a3c']

/** Shown after a wallpaper is saved: a small celebration, how to set it, and a short feedback form. */
export function Saved({ first, phone, choices, onClose }: { first: boolean; phone: boolean; choices: Omit<EventRow, 'kind'>; onClose: () => void }) {
  const [rating, setRating] = useState(0)
  const [again, setAgain] = useState('')
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const submit = () => {
    send({ ...choices, kind: 'feedback', rating, again: again || undefined, comment: comment.trim() || undefined })
    setSent(true)
  }
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-3 pt-6 md:pt-16" role="dialog" aria-modal="true" aria-label="Wallpaper saved">
      {/* Confetti falls from the top of the whole screen, over everything. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {Array.from({ length: first ? 70 : 36 }, (_, i) => (
          <span key={i} className="confetti" style={{ left: `${(i * 37 + (i % 5) * 3) % 100}%`, background: PIECES[i % PIECES.length], width: 6 + (i % 4) * 2, height: 10 + (i % 3) * 4, animationDelay: `${(i % 12) * 0.09}s`, animationDuration: `${2.2 + (i % 5) * 0.35}s` }} />
        ))}
      </div>
      <div className="relative w-full max-w-md rounded-lg border border-[var(--line)] bg-[var(--bg)] p-5">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-md border border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)]"><X size={16} /></button>
        <h2 className="flex items-center gap-2 pr-10 text-xl font-bold"><PartyPopper size={22} className="text-[#ffc454]" />{first ? 'You made your first wallpaper!' : 'Wallpaper ready'}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {phone ? 'Once it is in your Photos: open the picture, tap the share button, then "Use as Wallpaper".' : 'Find it in your downloads and set it as your desktop picture.'}
        </p>

        {feedbackOn() && !sent && (
          <div className="mt-5 space-y-4 border-t border-[var(--line)] pt-4">
            <div>
              <p className="mb-2 text-sm font-semibold">How would you rate Goalpaper?</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} out of 5`} aria-pressed={rating === n} className="grid h-11 w-11 place-items-center rounded-md border border-[var(--line)] hover:border-[var(--line-strong)]">
                    <Star size={20} className={n <= rating ? 'fill-[#ffc454] text-[#ffc454]' : 'text-[var(--muted)]'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Would you use it again?</p>
              <div className="flex gap-2">
                {['Yes', 'Maybe', 'No'].map((a) => (
                  <button key={a} type="button" onClick={() => setAgain(a)} aria-pressed={again === a}
                    className={`h-11 flex-1 rounded-md border text-sm ${again === a ? 'border-[var(--solid)] bg-[var(--solid)] text-[var(--solid-fg)]' : 'border-[var(--line)] hover:border-[var(--line-strong)]'}`}>{a}</button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">What should change or be added?</span>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} rows={3} placeholder="Optional"
                className="w-full rounded-md border border-[var(--line)] bg-[var(--field)] p-3 text-base outline-none focus:border-[var(--line-strong)]" />
            </label>
            <button type="button" onClick={submit} disabled={rating === 0} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--solid)] font-semibold text-[var(--solid-fg)] disabled:opacity-40"><Send size={16} />Send feedback</button>
            <p className="text-xs text-[var(--muted)]">Sends your rating, this note and which style you picked. Never your goals.</p>
          </div>
        )}
        {sent && <p className="mt-5 border-t border-[var(--line)] pt-4 text-sm font-semibold">Thank you. That helps a lot.</p>}
      </div>
    </div>
  )
}
