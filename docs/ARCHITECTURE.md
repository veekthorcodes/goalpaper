# Architecture

Goalpaper is a static web app. There is no server. The wallpaper is drawn on a canvas in the browser.

## The one idea

A wallpaper is a small piece of data, the `WallpaperSpec` in `src/engine/types.ts`: which style, which layout, the goals, the colour, the privacy setting. The engine turns that data into a picture. The screens only edit the data.

Because of that, the same spec can later be put in a share link, saved to an account, or sent to a server, without changing the engine.

## The parts

| Part | File | Job |
|---|---|---|
| Types | `src/engine/types.ts` | The shape of a wallpaper |
| Devices | `src/engine/devices.ts` | Sizes, and the areas kept clear for the clock and buttons |
| Text | `src/engine/text.ts` | Private mode (initials, code words) and the seeded random generator |
| Layout | `src/engine/layout.ts` | Where each goal goes: list, scattered, placed by hand. Pure functions, no browser needed |
| Styles | `src/engine/styles.ts` | The list of styles. Each style is one entry of data plus a background painter |
| Render | `src/engine/render.ts` | Draws background, photo and text onto a canvas of any size |
| Screens | `src/App.tsx` | Collects the user's choices, shows the preview, downloads the image |

## Rules that keep it easy to grow

1. **The engine does not know about React.** Nothing in `src/engine` imports from the screens.
2. **Layout is pure.** It takes text, an area and a measuring function, and returns positions. That is why it can be tested without a browser.
3. **Styles are data.** Adding a style means adding one entry to `STYLES`. No screen changes.
4. **Random is seeded.** The same seed always gives the same scattered layout, so a design can be saved and shared exactly.
5. **Nothing leaves the device.** Goals are kept in the browser's local storage. Photos are only held in memory.

## Where later features plug in

- **More styles:** new entries in `STYLES`.
- **Share links:** encode the `WallpaperSpec` into the page address.
- **AI backgrounds (paid):** a small server function returns an image, which is passed to `render` exactly like an uploaded photo.
- **Accounts and saved designs:** store the `WallpaperSpec`.
