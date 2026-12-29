/** Fonts the user can pick. All of them ship with the app, so a wallpaper looks the same on every device. */
export interface FontChoice {
  id: string
  name: string
  family: string
  weight: number
}

export const FONTS: FontChoice[] = [
  { id: 'anton', name: 'Anton (tall and bold)', family: "Anton, Impact, sans-serif", weight: 400 },
  { id: 'archivo-black', name: 'Archivo Black (heavy)', family: "'Archivo Black', sans-serif", weight: 400 },
  { id: 'bebas-neue', name: 'Bebas Neue (poster)', family: "'Bebas Neue', Impact, sans-serif", weight: 400 },
  { id: 'poppins', name: 'Poppins (clean)', family: 'Poppins, system-ui, sans-serif', weight: 700 },
  { id: 'space-grotesk', name: 'Space Grotesk (modern)', family: "'Space Grotesk', system-ui, sans-serif", weight: 700 },
  { id: 'playfair', name: 'Playfair Display (elegant)', family: "'Playfair Display', Georgia, serif", weight: 700 },
  { id: 'caveat', name: 'Caveat (handwritten)', family: 'Caveat, cursive', weight: 700 },
  { id: 'permanent-marker', name: 'Permanent Marker (paintbrush)', family: "'Permanent Marker', cursive", weight: 400 },
  { id: 'pacifico', name: 'Pacifico (curly script)', family: 'Pacifico, cursive', weight: 400 },
  { id: 'dancing-script', name: 'Dancing Script (soft script)', family: "'Dancing Script', cursive", weight: 700 },
  { id: 'metal-mania', name: 'Metal Mania (rock)', family: "'Metal Mania', Impact, sans-serif", weight: 400 },
  { id: 'bangers', name: 'Bangers (comic)', family: 'Bangers, Impact, sans-serif', weight: 400 },
  { id: 'righteous', name: 'Righteous (retro round)', family: 'Righteous, system-ui, sans-serif', weight: 400 },
  { id: 'press-start', name: 'Press Start (pixel game)', family: "'Press Start 2P', monospace", weight: 400 },
  { id: 'vt323', name: 'VT323 (old computer)', family: 'VT323, monospace', weight: 400 },
  { id: 'fredericka', name: 'Fredericka (chalk)', family: "'Fredericka the Great', Georgia, serif", weight: 400 },
]

export const fontById = (id: string | undefined) => FONTS.find((f) => f.id === id)
