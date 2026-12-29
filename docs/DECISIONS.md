# Decisions

Newest at the bottom. Each entry says what was decided and why.

| Date | Decision | Why |
|---|---|---|
| 29 Dec 2026 | Web app, not an app-store app | Fastest to ship, and one link works on every device |
| 29 Dec 2026 | No server and no accounts in version one | Nothing to run or pay for, at any number of users |
| 29 Dec 2026 | The picture is drawn in the browser | Free to run, and goals never leave the device |
| 29 Dec 2026 | Words are drawn by code, not by an AI image model | AI image models smudge and misspell exact words |
| 29 Dec 2026 | AI backgrounds are left for later, as a paid extra | Each generated image costs money |
| 29 Dec 2026 | Up to five goals | Stays readable on a lock screen |
| 29 Dec 2026 | React, Vite, TypeScript, Tailwind, hosted on Vercel | Same stack as Hemlique's frontend, so it is familiar to maintain |
| 29 Dec 2026 | Layout is a separate choice from style | Codes does not always want a list. Three layouts: list, scattered, place it myself |
| 29 Dec 2026 | Private mode: initials or the user's own code words | Some people want a wallpaper only they can read |
| 29 Dec 2026 | Users can add their own photo as the background | Makes wallpapers livelier. The app supplies no photos of its own, so there are no image-rights problems |
| 29 Dec 2026 | Two fonts (Anton, Archivo Black) ship with the app | Phones do not have the same fonts, so two styles looked different per device |
| 29 Dec 2026 | Name: Goalpaper | Chosen by Codes. It says what it is |
| 29 Dec 2026 | Background colour and text colour are separate, and both are optional | Codes wanted the colour to shape the background too. Leaving them unset keeps each style's own look |
| 29 Dec 2026 | The shade over a photo uses the background colour | So the photo stays visible but takes on the user's colour |
| 29 Dec 2026 | Dragging needs a Move goals button | On a phone, dragging on the preview blocked scrolling the page |
| 29 Dec 2026 | Dropdowns instead of rows of buttons, and smaller corners | Codes found the buttons scattered and does not like fully rounded corners |
| 29 Dec 2026 | Light and dark themes for the app | Codes asked for both. Wallpaper styles do not change with the theme |
| 29 Dec 2026 | Dropped hand placement; Scattered does the job with a stronger shuffle | Codes tried dragging and turning on his phone and preferred to shuffle until it looks right. Less to maintain |
| 29 Dec 2026 | Photo crop uses sliders (zoom, across, up and down), not dragging | Dragging on the preview fought with scrolling on a phone |
| 29 Dec 2026 | Fonts are bundled with the app, not loaded from the web | Same look on every device, and nothing is fetched from outside |
| 29 Dec 2026 | Arranged layouts fall back to a plain list when the goals cannot fit cleanly | Long goals must never overlap or run off the screen |
| 29 Dec 2026 | Vercel Web Analytics for visit counts | Already on Vercel, free up to 50,000 events a month, no cookies. Counting saves and style picks needs custom events, which the free plan does not include |
| 29 Dec 2026 | Supabase for feedback and save counts | Codes chose it over a Google Form. One add-only table; the website cannot read it. Keys live in Vercel settings, not in the repo |
| 29 Dec 2026 | A style is more than colour and font: it sets how goals are drawn (treatment, marker, grain) | Codes found the styles too alike. Treatments make each one look different at a glance |
| 29 Dec 2026 | Poster layouts fill the width with tight lines | The wallpapers looked amateur because the text was small in a lot of empty space |
| 29 Dec 2026 | Save as JPEG | Grain and photos made PNG files several times larger and slow to save on a phone |
| 29 Dec 2026 | Celebration and feedback on the first wallpaper only | Codes did not want it on every save |
