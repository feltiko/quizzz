import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import '@fontsource-variable/golos-text'
import '@fontsource/russo-one'
import '@fontsource/nunito/900.css'
import App from '@/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
