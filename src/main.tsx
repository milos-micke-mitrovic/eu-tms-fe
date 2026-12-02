import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './app/providers/app-providers'
import { router } from './app/routes/router'
import '@fontsource-variable/inter'
import { i18nReady } from '@/i18n'
import '@/lib/zod-i18n'
import '@/styles/globals.css'

// Render only once the active language is loaded so t() is synchronous everywhere.
void i18nReady.finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </StrictMode>
  )
)
