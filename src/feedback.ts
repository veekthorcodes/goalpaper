/**
 * Where feedback and save counts go. Empty url = nothing is sent and the rating form is hidden.
 *
 * It is a Google Form's "formResponse" address, with the form's field ids below. Answers land in a
 * Google Sheet. Only choices (style, layout, font, screen) and what the person writes in the feedback
 * box are sent. Goals are never sent.
 */
export const FEEDBACK = {
  url: '',
  fields: { kind: '', rating: '', again: '', comment: '', style: '', layout: '', font: '', screen: '', photo: '' },
}

export type FeedbackRow = Partial<Record<keyof typeof FEEDBACK.fields, string>>

export const feedbackOn = () => FEEDBACK.url !== ''

/** Sends one row. Fails quietly: feedback must never get in the way of the app. */
export function send(row: FeedbackRow): void {
  if (!feedbackOn()) return
  const body = new URLSearchParams()
  for (const [key, value] of Object.entries(row)) {
    const id = FEEDBACK.fields[key as keyof typeof FEEDBACK.fields]
    if (id && value) body.append(id, value)
  }
  void fetch(FEEDBACK.url, { method: 'POST', mode: 'no-cors', body }).catch(() => {})
}
