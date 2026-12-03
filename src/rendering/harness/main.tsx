import '@fontsource-variable/newsreader'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Harness } from './Harness'

if (!import.meta.env.DEV) throw new Error('Harness sceny działa tylko w trybie dev')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Harness />
  </StrictMode>,
)
