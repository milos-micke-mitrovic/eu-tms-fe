import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { SidebarMenuButton } from '@/shared/ui/sidebar'

// The palette (cmdk + its query) loads on first open, not with the app shell.
const GlobalSearchDialog = lazy(() => import('./global-search-dialog'))

const isMac =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.userAgent)
export const SEARCH_SHORTCUT = isMac ? '⌘K' : 'Ctrl K'

/**
 * Sidebar search button plus the global Ctrl/⌘ + K shortcut. Renders inside a
 * `SidebarMenuItem`.
 */
export function GlobalSearch() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  // Keep the palette mounted after the first open (instant reopen).
  const [loaded, setLoaded] = useState(false)

  const show = () => {
    setLoaded(true)
    setOpen(true)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setLoaded(true)
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <SidebarMenuButton
        onClick={show}
        tooltip={`${t('search.button')} (${SEARCH_SHORTCUT})`}
        className="text-muted-foreground border-input bg-background hover:text-foreground border shadow-xs"
      >
        <Search className="size-4" />
        <span className="text-sm">{t('search.button')}</span>
        <kbd className="bg-muted text-muted-foreground ml-auto rounded px-1.5 py-0.5 font-sans text-[11px] font-medium">
          {SEARCH_SHORTCUT}
        </kbd>
      </SidebarMenuButton>
      {loaded && (
        <Suspense fallback={null}>
          <GlobalSearchDialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  )
}
