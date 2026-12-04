import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Building2,
  ClipboardList,
  IdCard,
  Loader2,
  Receipt,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/ui/overlay/command'
import { useDebounce } from '@/shared/hooks/use-debounce'
import { useAuth } from '@/app/providers/auth-provider'
import {
  APP_ROUTES,
  buildNav,
  isNavGroup,
  type NavItem,
} from '@/app/routes/route-manifest'
import {
  MIN_SEARCH_LENGTH,
  useGlobalSearch,
  type SearchGroup,
} from '../api/use-global-search'

const GROUP_ICONS: Record<SearchGroup['key'], LucideIcon> = {
  routes: ClipboardList,
  vehicles: Truck,
  drivers: IdCard,
  partners: Building2,
  invoices: Receipt,
}

/** Case- and diacritic-insensitive: "sifarnici" matches "Šifarnici". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

/**
 * A page matches when a word of its name starts with the query ("voz" ->
 * Vozila, Vozači), not mid-word ("vo" must not match Dozvole).
 */
export function pageMatches(name: string, query: string): boolean {
  const q = normalize(query.trim())
  if (!q) return true
  return normalize(name)
    .split(/[\s/-]+/)
    .some((word) => word.startsWith(q))
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Ctrl/⌘ + K palette: jump to a page, or to an order, vehicle, driver,
 * partner or invoice (opens its detail drawer via `?id=`).
 */
export function GlobalSearchDialog({ open, onOpenChange }: Props) {
  const { t } = useTranslation(['common', 'navigation'])
  const navigate = useNavigate()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, 250)
  const { groups, loading, active } = useGlobalSearch(debounced)

  // Every page the user may open, with its sidebar group as context.
  const pages = useMemo(() => {
    const nav = buildNav(APP_ROUTES, user?.role)
    return [...nav.main, ...nav.bottom].flatMap<NavItem & { group?: string }>(
      (entry) =>
        isNavGroup(entry)
          ? entry.items.map((item) => ({
              ...item,
              group: t(`navigation:${entry.label}`),
            }))
          : [entry]
    )
  }, [user?.role, t])

  const matchingPages = pages.filter((p) =>
    pageMatches(t(`navigation:sidebar.${p.key}`), query)
  )
  const hitCount = groups.reduce((n, g) => n + g.hits.length, 0)
  const searching =
    loading || (query.trim().length >= MIN_SEARCH_LENGTH && query !== debounced)

  const go = (path: string) => {
    onOpenChange(false)
    setQuery('')
    navigate(path)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setQuery('')
        onOpenChange(next)
      }}
      title={t('search.title')}
      description={t('search.description')}
      showCloseButton={false}
      shouldFilter={false}
      className="top-[12%] translate-y-0 sm:max-w-xl"
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder={t('search.placeholder')}
      />
      <CommandList className="max-h-[min(60vh,420px)]">
        {!searching && <CommandEmpty>{t('search.empty')}</CommandEmpty>}
        {searching && hitCount === 0 && (
          <div className="text-muted-foreground flex items-center justify-center gap-2 py-6 text-sm">
            <Loader2 className="size-4 animate-spin" />
            {t('search.loading')}
          </div>
        )}

        {matchingPages.length > 0 && (
          <CommandGroup heading={t('search.pages')}>
            {matchingPages.map((p) => (
              <CommandItem
                key={p.path}
                value={`page-${p.path}`}
                onSelect={() => go(p.path)}
              >
                <p.icon />
                <span>{t(`navigation:sidebar.${p.key}`)}</span>
                {p.group && (
                  <span className="text-muted-foreground">{p.group}</span>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {active &&
          groups
            .filter((g) => g.hits.length > 0)
            .map((g) => {
              const Icon = GROUP_ICONS[g.key]
              return (
                <CommandGroup key={g.key} heading={t(`search.${g.key}`)}>
                  {g.hits.map((hit) => (
                    <CommandItem
                      key={`${g.key}-${hit.id}`}
                      value={`${g.key}-${hit.id}`}
                      onSelect={() => go(hit.path)}
                    >
                      <Icon />
                      <span className="truncate font-medium">{hit.label}</span>
                      {hit.detail && (
                        <span className="text-muted-foreground truncate">
                          {hit.detail}
                        </span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )
            })}
      </CommandList>
      <div className="text-muted-foreground flex items-center gap-4 border-t px-3 py-2 text-xs">
        <span>
          <kbd className="font-sans">↑↓</kbd> {t('search.hintNavigate')}
        </span>
        <span>
          <kbd className="font-sans">↵</kbd> {t('search.hintOpen')}
        </span>
        <span>
          <kbd className="font-sans">esc</kbd> {t('search.hintClose')}
        </span>
      </div>
    </CommandDialog>
  )
}

export default GlobalSearchDialog
