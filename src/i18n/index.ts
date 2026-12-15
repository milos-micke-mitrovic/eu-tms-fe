import i18n, { type BackendModule, type ResourceLanguage } from 'i18next'
import { initReactI18next } from 'react-i18next'

export const defaultNS = 'common'

export const namespaces = [
  'common',
  'navigation',
  'auth',
  'fleet',
  'partners',
  'spedition',
  'fuel',
  'dashboard',
  'finance',
  'reports',
  'permits',
  'tenants',
  'users',
  'tachograph',
  'payroll',
  'collections',
  'codebooks',
  'tracking',
] as const

export const supportedLanguages = ['sr', 'en'] as const
export type SupportedLanguage = (typeof supportedLanguages)[number]

// Each language is one lazy chunk containing all of its namespaces, so the
// entry bundle carries no translations and only the active language is fetched.
const languageLoaders: Record<
  SupportedLanguage,
  () => Promise<{ default: ResourceLanguage }>
> = {
  sr: () => import('./locales/sr'),
  en: () => import('./locales/en'),
}

const languageCache = new Map<string, Promise<ResourceLanguage>>()

function loadLanguage(lng: string): Promise<ResourceLanguage> {
  const loader = languageLoaders[lng as SupportedLanguage]
  if (!loader) return Promise.reject(new Error(`Unsupported language: ${lng}`))
  if (!languageCache.has(lng)) {
    languageCache.set(
      lng,
      loader().then((m) => m.default)
    )
  }
  return languageCache.get(lng)!
}

const lazyLanguageBackend: BackendModule = {
  type: 'backend',
  init() {},
  read(lng, ns, callback) {
    loadLanguage(lng).then(
      (resources) => callback(null, resources[ns] ?? {}),
      (err: Error) => callback(err, false)
    )
  },
}

const storedLanguage = localStorage.getItem('i18n-lang')
const initialLanguage: SupportedLanguage = supportedLanguages.includes(
  storedLanguage as SupportedLanguage
)
  ? (storedLanguage as SupportedLanguage)
  : 'sr'

/**
 * Resolves once the active language is loaded. `main.tsx` awaits it before the
 * first render, so `t()` is always synchronous inside the app.
 */
export const i18nReady = i18n
  .use(lazyLanguageBackend)
  .use(initReactI18next)
  .init({
    lng: initialLanguage,
    supportedLngs: [...supportedLanguages],
    ns: [...namespaces],
    defaultNS,
    // No cross-language fallback: sr and en have identical keys (enforced by
    // i18n.test.ts), and a fallback would force both languages to load.
    fallbackLng: false,
    interpolation: {
      escapeValue: false,
    },
    // Dev only: log keys that don't resolve (they'd show as raw text). The e2e
    // smoke test fails on console errors, so missing dynamic keys
    // (t(`statuses.${s}`)) are caught there; literal keys are checked
    // statically by keys-used.test.ts.
    saveMissing: import.meta.env.DEV,
    missingKeyHandler: (_lngs, ns, key) => {
      console.error(`[i18n] missing translation: ${ns}:${key}`)
    },
  })

export default i18n
