/// <reference types="vite/client" />

declare module '@fontsource-variable/inter'

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  /** Sentry DSN; error reporting is off when unset. */
  readonly VITE_SENTRY_DSN?: string
  /** Sentry environment name; defaults to the Vite mode. */
  readonly VITE_SENTRY_ENVIRONMENT?: string
  /** Recipient of the header "Send feedback" email; the button is hidden when unset. */
  readonly VITE_FEEDBACK_EMAIL?: string
  /** Map tile URL template ({z}/{x}/{y}); OpenStreetMap when unset (dev only). */
  readonly VITE_MAP_TILE_URL?: string
  /** Attribution the tile provider requires (HTML). */
  readonly VITE_MAP_ATTRIBUTION?: string
  /** Injected at build time by vite.config.ts. */
  readonly VITE_APP_VERSION?: string
  readonly VITE_GIT_COMMIT?: string
  readonly VITE_SENTRY_RELEASE?: string
}
