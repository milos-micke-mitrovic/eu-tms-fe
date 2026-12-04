import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './app/providers/app-providers'
import { router } from './app/routes/router'
import '@fontsource-variable/inter'
import { i18nReady } from '@/i18n'
import '@/lib/zod-i18n'
import '@/styles/globals.css'
import { initMonitoring } from '@/shared/monitoring/monitoring'
import { ErrorBoundary } from '@/app/routes/error-boundary'
import { RouteProgressBar } from '@/shared/ui/route-progress-bar'

// Render only once the active language is loaded so t() is synchronous everywhere.
// Error reporting starts in parallel (a no-op without VITE_SENTRY_DSN).
void Promise.allSettled([i18nReady, initMonitoring()]).finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <AppProviders>
          <RouteProgressBar />
          <RouterProvider router={router} />
        </AppProviders>
      </ErrorBoundary>
    </StrictMode>
  )
)
