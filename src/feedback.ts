/**
 * Save counts and feedback go to one Supabase table (see supabase/events.sql).
 *
 * The two values below come from the hosting settings (Vercel environment variables), not from this
 * repo. Without them nothing is sent and the rating form stays hidden. The key is Supabase's public
 * "anon" key: it is meant to be in the browser, and the table's rules let it add rows only.
 *
 * Only choices (style, layout, font, screen, photo yes/no) and what the person writes in the feedback
 * box are sent. Goals are never sent.
 */
const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '') ?? ''
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? ''

export interface EventRow {
  kind: 'saved' | 'feedback'
  rating?: number
  again?: string
  comment?: string
  style?: string
  layout?: string
  font?: string
  screen?: string
  photo?: boolean
}

export const feedbackOn = () => URL_ !== '' && KEY !== ''

/** Sends one row. Fails quietly: feedback must never get in the way of the app. */
export function send(row: EventRow): void {
  if (!feedbackOn()) return
  void fetch(`${URL_}/rest/v1/events`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
    keepalive: true,
  }).catch(() => {})
}
