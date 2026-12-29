# Changelog

## Unreleased

- First version of the drawing engine: six styles, three layouts, private mode, background photo, three device sizes.
- First version of the screens: goal inputs, style, layout, privacy, colour, photo, live preview, download.
- Tests for private text and for the list and scattered layouts.
- Checks on every push: lint, tests, build.
- Place it myself: each goal can now be turned a full circle and resized, with sliders and quick 90 degree buttons.
- Place it myself: a Move goals button turns dragging on and off, so the page can still be scrolled on a phone.
- Style, layout, privacy and screen are now dropdowns in a tidy grid, and colour and photo line up.
- On phones the preview stays pinned at the top while you change settings.
- Corners are less rounded throughout.
- Light and dark themes for the app, following the device setting at first, with a button to switch.
- Separate background colour and text colour. Each starts as the style's own and can be reset.
- With a photo, the shade laid over it uses the background colour, with a slider for its strength.
- Removed 'Place it myself'. Scattered is now much more varied: bigger size differences, steep and sideways turns, and goals spread over the whole screen.
- Code words: the field now sits under each goal with a line explaining it, and the page no longer zooms or scrolls sideways on phones.
- Font picker with seven bundled fonts, or the style's own.
- Photo crop: zoom in and choose which part of the photo shows.
- Icons on the theme switch, add, remove, reset, photo, shuffle and download.
- Fifteen more styles (21 in all): black and white, paintbrush, rock, bubblegum pink, soft pastel, comic, retro arcade, terminal, sunset, ocean, forest, chalkboard, black and gold, night sky. Nine more fonts (16 in all).
- Eight more layouts (ten in all): spaced out, left and right, stairs, standing columns, around the edges, circle, corners, one big goal. The photo slider now sets how visible the photo is, from hidden to fully clear.
- On phones the button opens the share sheet, where Save Image puts the wallpaper in Photos.
- Logo, app icons, and a title, description and picture for when the link is shared.
- Visit counting with Vercel Web Analytics: visits, countries and device types only. No cookies, and nothing the user types.
- After saving: a small celebration (confetti on the first one), how to set the wallpaper, and a feedback form (rating, would you use it again, a note). The form shows once a place to send answers is set in `src/feedback.ts`.
- Feedback and save counts now go to a Supabase table (add-only). Switched on by two environment variables.
- Styles reworked so each one draws goals its own way: numbered, on highlighter blocks, on label tape, hollow outlines, neon glow, comic edges, stacked shadows, ruled lines. 23 styles. "Paintbrush" is now brush lettering (the font), with no painted strokes behind it.
- Two poster layouts: one fills the screen edge to edge, one sits big at the bottom. "Spaced out" and "Stairs" removed for being too close to the others.
- Film grain and darker corners on most styles; photos get a top and bottom shade like a film poster.
- Optional small heading above the goals, for example "2027".
- Wallpapers save as JPEG (smaller and quicker).
- The celebration and feedback form show on the first wallpaper only; later saves get a short note.
