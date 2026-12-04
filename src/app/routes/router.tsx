import { lazy, Suspense, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useRouteError,
} from 'react-router-dom'
import { RouteGuard } from './route-guard'
import { APP_ROUTES } from './route-manifest'
import { DashboardLayout } from '@/app/layouts/dashboard-layout'
import { NotFoundPage } from './not-found-page'
import { ErrorBoundary } from './error-boundary'
import { TruckLoader } from '@/shared/ui/truck-loader'
import { useAuth } from '@/app/providers/auth-provider'
import { getDefaultRoute } from '@/features/auth/utils'
import { reportError } from '@/shared/monitoring/monitoring'
import { trackRouteLoad } from '@/shared/utils/route-loading'

// Pages outside the dashboard layout (sidebar pages live in route-manifest.ts)
const LoginPage = lazy(() =>
  trackRouteLoad(import('@/features/auth/pages/login-page')).then((m) => ({
    default: m.LoginPage,
  }))
)

const TenantsPage = lazy(() =>
  trackRouteLoad(import('@/features/tenants/pages/tenants-page')).then((m) => ({
    default: m.TenantsPage,
  }))
)

const TenantLayout = lazy(() =>
  trackRouteLoad(import('@/features/tenants/layouts/tenant-layout')).then(
    (m) => ({
      default: m.TenantLayout,
    })
  )
)

// Redirects to the user's default route based on role
function DefaultRedirect() {
  const { user } = useAuth()
  return <Navigate to={getDefaultRoute(user)} replace />
}

// Loading fallback for lazy-loaded pages
function PageLoadingFallback() {
  return (
    // Screen-centred, exactly where the boot screen's truck (index.html) was,
    // so a refresh hands over without the truck jumping.
    <div className="pointer-events-none fixed inset-0 grid place-items-center">
      <TruckLoader showLabel={false} />
    </div>
  )
}

// Wrapper for lazy-loaded pages with error boundary and suspense
function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoadingFallback />}>{children}</Suspense>
    </ErrorBoundary>
  )
}

function RouterErrorFallback() {
  const { t } = useTranslation('common')
  const error = useRouteError()
  useEffect(() => {
    reportError(error, { source: 'router' })
  }, [error])
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="text-primary mb-6 text-[80px] leading-none font-bold opacity-20">
        !
      </div>
      <p className="mb-2 text-xl font-semibold">{t('errorBoundary.title')}</p>
      <p className="text-muted-foreground mb-6 text-sm">
        {t('errorBoundary.message')}
      </p>
      <button
        onClick={() => (window.location.href = '/')}
        className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
      >
        {t('notFound.goHome')}
      </button>
    </div>
  )
}

export const router = createBrowserRouter([
  // Public routes (no auth required)
  {
    errorElement: <RouterErrorFallback />,
    element: (
      <RouteGuard requireAuth={false}>
        <Outlet />
      </RouteGuard>
    ),
    children: [
      {
        path: '/login',
        element: (
          <LazyPage>
            <LoginPage />
          </LazyPage>
        ),
      },
    ],
  },
  // SUPER_ADMIN routes (tenant management, no sidebar)
  {
    errorElement: <RouterErrorFallback />,
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['SUPER_ADMIN']}>
        <Suspense fallback={<PageLoadingFallback />}>
          <TenantLayout />
        </Suspense>
      </RouteGuard>
    ),
    children: [
      {
        path: '/tenants',
        element: (
          <LazyPage>
            <TenantsPage />
          </LazyPage>
        ),
      },
    ],
  },
  // Protected routes (auth required)
  {
    errorElement: <RouterErrorFallback />,
    element: <DashboardLayout />,
    children: [
      {
        path: '/',
        element: <DefaultRedirect />,
      },
      // Every sidebar page comes from the route manifest.
      ...APP_ROUTES.map(({ path, page: Page, roles }) => {
        const element = (
          <LazyPage>
            <Page />
          </LazyPage>
        )
        return {
          path,
          element: roles ? (
            <RouteGuard allowedRoles={roles}>{element}</RouteGuard>
          ) : (
            element
          ),
        }
      }),
    ],
  },
  // 404 catch-all
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
