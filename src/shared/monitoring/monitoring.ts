// Error reporting (Sentry). Everything here is a no-op until VITE_SENTRY_DSN is
// set, and @sentry/react is loaded with a dynamic import so builds without a DSN
// don't ship it in the entry chunk.
//
// Privacy: only the user id, role and tenant id are attached — never email or
// name — and tokens in URLs are filtered out before anything is sent.

type SentryModule = typeof import('./sentry-client')

export type MonitoringUser = {
  id: number | string
  role: string
  tenantId?: number | null
}

const env = import.meta.env

export const APP_VERSION: string = env.VITE_APP_VERSION ?? '0.0.0'
export const GIT_COMMIT: string = env.VITE_GIT_COMMIT ?? 'unknown'

let sentry: SentryModule | null = null
// The user may be known (restored session) before Sentry finishes loading.
let pendingUser: MonitoringUser | null = null

const TOKEN_PARAM = /([?&](?:access_?token|refresh_?token|token)=)[^&#]*/gi

export function scrubUrl(url: string): string {
  return url.replace(TOKEN_PARAM, '$1[Filtered]')
}

function applyUser(s: SentryModule, user: MonitoringUser | null) {
  if (!user) {
    s.setUser(null)
    s.setTag('role', undefined)
    s.setTag('tenant', undefined)
    return
  }
  s.setUser({ id: String(user.id) })
  s.setTag('role', user.role)
  s.setTag('tenant', user.tenantId == null ? 'none' : String(user.tenantId))
}

export function isMonitoringEnabled(): boolean {
  return Boolean(env.VITE_SENTRY_DSN)
}

/** Loads and starts Sentry when a DSN is configured. Resolves either way. */
export async function initMonitoring(): Promise<void> {
  const dsn = env.VITE_SENTRY_DSN
  if (!dsn || sentry) return
  try {
    const s = await import('./sentry-client')
    s.init({
      dsn,
      environment: env.VITE_SENTRY_ENVIRONMENT || env.MODE,
      release:
        env.VITE_SENTRY_RELEASE ??
        `eu-tms-dashboard@${APP_VERSION}+${GIT_COMMIT}`,
      // No automatic user info, cookies, headers, bodies or GraphQL variables:
      // those can carry names, emails and tokens.
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        graphQL: { document: true, variables: false },
      },
      beforeSend(event) {
        if (event.request?.url) event.request.url = scrubUrl(event.request.url)
        if (event.user) event.user = { id: event.user.id }
        return event
      },
      beforeBreadcrumb(crumb) {
        const url = crumb.data?.url
        if (typeof url === 'string')
          crumb.data = { ...crumb.data, url: scrubUrl(url) }
        return crumb
      },
    })
    sentry = s
    applyUser(s, pendingUser)
  } catch {
    // Monitoring must never break the app (e.g. chunk blocked by an ad blocker).
  }
}

export function setMonitoringUser(user: MonitoringUser | null): void {
  pendingUser = user
  if (sentry) applyUser(sentry, user)
}

/** Reports an error caught by an error boundary (or anywhere else). */
export function reportError(
  error: unknown,
  context?: { componentStack?: string; source?: string }
): void {
  if (!sentry) return
  sentry.withScope((scope) => {
    if (context?.source) scope.setTag('source', context.source)
    if (context?.componentStack) {
      scope.setContext('react', { componentStack: context.componentStack })
    }
    sentry!.captureException(error)
  })
}
