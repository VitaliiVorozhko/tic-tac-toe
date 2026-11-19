import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Before the app: the first render must already have the user's language.
import '@/shared/i18n'
import { App } from '@/app'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
