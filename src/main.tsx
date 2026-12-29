import '@fontsource/anton'
import '@fontsource/archivo-black'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/playfair-display/latin-700.css'
import '@fontsource/caveat/latin-700.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
