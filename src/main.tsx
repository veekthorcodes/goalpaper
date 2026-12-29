import '@fontsource/anton'
import '@fontsource/archivo-black'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/playfair-display/latin-700.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/permanent-marker/latin-400.css'
import '@fontsource/metal-mania/latin-400.css'
import '@fontsource/pacifico/latin-400.css'
import '@fontsource/dancing-script/latin-700.css'
import '@fontsource/bangers/latin-400.css'
import '@fontsource/press-start-2p/latin-400.css'
import '@fontsource/righteous/latin-400.css'
import '@fontsource/vt323/latin-400.css'
import '@fontsource/fredericka-the-great/latin-400.css'
import { Analytics } from '@vercel/analytics/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Counts visits only (page, country, device type). No cookies, and never anything the user types. */}
    <Analytics />
  </StrictMode>,
)
