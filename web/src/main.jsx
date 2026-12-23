import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/freeman'
import '@fontsource-variable/cairo'
import config from '../site.config.json'
import App from './App.jsx'
import './styles.css'

// The brand colours come from the configuration file.
for (const [name, value] of Object.entries(config.brand.colors))
  document.documentElement.style.setProperty(`--${name}`, value)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
