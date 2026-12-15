import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import {
  LayoutDashboard,
  Bell,
  ClipboardList,
  Receipt,
  Truck,
  Users,
  Container,
  Handshake,
  Fuel,
  FileText,
  Coins,
  BarChart3,
  PieChart,
  ShieldCheck,
  UserCog,
  Timer,
  Banknote,
  HandCoins,
  Library,
  MapPinned,
  type LucideIcon,
} from 'lucide-react'
import type { User } from '@/features/auth/types'
import { trackRouteLoad } from '@/shared/utils/route-loading'

/**
 * Single source of truth for the pages inside the dashboard layout: the router
 * and the sidebar are both generated from `APP_ROUTES`.
 *
 * Adding a page = one entry here (+ the page component). Array order is the
 * sidebar order; a group appears where its first item is.
 */

type Role = User['role']

/** Lazy-loads a named export so pages can keep `export function XPage`. */
function lazyPage<M extends Record<string, unknown>>(
  load: () => Promise<M>,
  name: keyof M & string
): LazyExoticComponent<ComponentType> {
  return lazy(() =>
    trackRouteLoad(load()).then((m) => ({ default: m[name] as ComponentType }))
  )
}

export const NAV_GROUPS = {
  spedition: { label: 'groups.spedition', icon: ClipboardList },
  fleet: { label: 'groups.fleet', icon: Truck },
  finance: { label: 'groups.finance', icon: Coins },
  analytics: { label: 'groups.analytics', icon: BarChart3 },
  admin: { label: 'groups.admin', icon: Library },
} as const satisfies Record<string, { label: string; icon: LucideIcon }>

export type NavGroupId = keyof typeof NAV_GROUPS

export type AppRoute = {
  path: string
  /** i18n key under `navigation:sidebar.*` (label + tooltip). */
  key: string
  icon: LucideIcon
  page: LazyExoticComponent<ComponentType>
  /** Restricts both the route (RouteGuard) and the sidebar entry. */
  roles?: Role[]
  /** Sidebar placement: a group, top level (`'top'`), the bottom block, or hidden. */
  nav: NavGroupId | 'top' | 'bottom' | false
}

export const APP_ROUTES: AppRoute[] = [
  {
    path: '/dashboard',
    key: 'dashboard',
    icon: LayoutDashboard,
    nav: 'top',
    page: lazyPage(
      () => import('@/features/dashboard/pages/dashboard-page'),
      'DashboardPage'
    ),
  },
  // Full list behind the sidebar bell ("Show all"); not a nav entry itself.
  {
    path: '/notifications',
    key: 'notifications',
    icon: Bell,
    nav: false,
    page: lazyPage(
      () => import('@/features/notifications/pages/notifications-page'),
      'NotificationsPage'
    ),
  },
  // ── Spedition ──
  {
    path: '/routes',
    key: 'routes',
    icon: ClipboardList,
    nav: 'spedition',
    page: lazyPage(
      () => import('@/features/spedition/pages/routes-page'),
      'RoutesPage'
    ),
  },
  {
    path: '/partners',
    key: 'partners',
    icon: Handshake,
    nav: 'spedition',
    page: lazyPage(
      () => import('@/features/partners/pages/partners-page'),
      'PartnersPage'
    ),
  },
  {
    path: '/permits',
    key: 'permits',
    icon: ShieldCheck,
    nav: 'spedition',
    page: lazyPage(
      () => import('@/features/permits/pages/permits-page'),
      'PermitsPage'
    ),
  },
  // ── Fleet ──
  {
    path: '/vehicles',
    key: 'vehicles',
    icon: Truck,
    nav: 'fleet',
    page: lazyPage(
      () => import('@/features/fleet/pages/vehicles-page'),
      'VehiclesPage'
    ),
  },
  {
    path: '/drivers',
    key: 'drivers',
    icon: Users,
    nav: 'fleet',
    page: lazyPage(
      () => import('@/features/fleet/pages/drivers-page'),
      'DriversPage'
    ),
  },
  {
    path: '/trailers',
    key: 'trailers',
    icon: Container,
    nav: 'fleet',
    page: lazyPage(
      () => import('@/features/fleet/pages/trailers-page'),
      'TrailersPage'
    ),
  },
  {
    path: '/fuel',
    key: 'fuel',
    icon: Fuel,
    nav: 'fleet',
    page: lazyPage(() => import('@/features/fuel/pages/fuel-page'), 'FuelPage'),
  },
  {
    path: '/tachograph',
    key: 'tachograph',
    icon: Timer,
    nav: 'fleet',
    page: lazyPage(
      () => import('@/features/tachograph/pages/tachograph-page'),
      'TachographPage'
    ),
  },
  // Live positions + driving times from PratiMe. Same roles as the GraphQL
  // queries behind it (ADMIN, SPEDITER).
  {
    path: '/tracking',
    key: 'tracking',
    icon: MapPinned,
    nav: 'fleet',
    roles: ['ADMIN', 'SPEDITER'],
    page: lazyPage(
      () => import('@/features/tracking/pages/tracking-page'),
      'TrackingPage'
    ),
  },
  // ── Finance ──
  {
    path: '/invoices',
    key: 'invoices',
    icon: FileText,
    nav: 'finance',
    page: lazyPage(
      () => import('@/features/finance/pages/invoices-page'),
      'InvoicesPage'
    ),
  },
  {
    path: '/expenses',
    key: 'expenses',
    icon: Receipt,
    nav: 'finance',
    page: lazyPage(
      () => import('@/features/spedition/pages/expenses-page'),
      'ExpensesPage'
    ),
  },
  {
    path: '/exchange-rates',
    key: 'exchangeRates',
    icon: Coins,
    nav: 'finance',
    page: lazyPage(
      () => import('@/features/finance/pages/exchange-rates-page'),
      'ExchangeRatesPage'
    ),
  },
  {
    path: '/payroll',
    key: 'payroll',
    icon: Banknote,
    nav: 'finance',
    // Matches the backend: PayrollController is ADMIN/ACCOUNTING only.
    roles: ['ADMIN', 'ACCOUNTING'],
    page: lazyPage(
      () => import('@/features/payroll/pages/payroll-page'),
      'PayrollPage'
    ),
  },
  {
    path: '/collections',
    key: 'collections',
    icon: HandCoins,
    nav: 'finance',
    page: lazyPage(
      () => import('@/features/collections/pages/collections-page'),
      'CollectionsPage'
    ),
  },
  // ── Analytics ──
  {
    path: '/reports',
    key: 'reports',
    icon: BarChart3,
    nav: 'analytics',
    page: lazyPage(
      () => import('@/features/reports/pages/reports-page'),
      'ReportsPage'
    ),
  },
  {
    path: '/statistics',
    key: 'statistics',
    icon: PieChart,
    nav: 'analytics',
    page: lazyPage(
      () => import('@/features/reports/pages/statistics-page'),
      'StatisticsPage'
    ),
  },
  // ── Admin ──
  {
    path: '/codebooks',
    key: 'codebooks',
    icon: Library,
    nav: 'admin',
    roles: ['ADMIN'],
    page: lazyPage(
      () => import('@/features/codebooks/pages/codebooks-page'),
      'CodebooksPage'
    ),
  },
  {
    path: '/users',
    key: 'users',
    icon: UserCog,
    nav: 'bottom',
    roles: ['ADMIN'],
    page: lazyPage(
      () => import('@/features/users/pages/users-page'),
      'UsersPage'
    ),
  },
]

// ── Sidebar model ────────────────────────────────────────────

export type NavItem = Pick<AppRoute, 'key' | 'path' | 'icon'>
export type NavGroup = {
  id: NavGroupId
  label: string
  icon: LucideIcon
  items: NavItem[]
}

export function isNavGroup(entry: NavItem | NavGroup): entry is NavGroup {
  return 'items' in entry
}

/** Sidebar entries visible to `role`; empty groups are dropped. */
export function buildNav(routes: AppRoute[], role: string | undefined) {
  const main: (NavItem | NavGroup)[] = []
  const bottom: NavItem[] = []
  const groups = new Map<NavGroupId, NavGroup>()

  for (const route of routes) {
    if (route.nav === false) continue
    if (route.roles && !route.roles.includes(role as Role)) continue
    const item: NavItem = {
      key: route.key,
      path: route.path,
      icon: route.icon,
    }
    if (route.nav === 'top') main.push(item)
    else if (route.nav === 'bottom') bottom.push(item)
    else {
      let group = groups.get(route.nav)
      if (!group) {
        group = { id: route.nav, ...NAV_GROUPS[route.nav], items: [] }
        groups.set(route.nav, group)
        main.push(group)
      }
      group.items.push(item)
    }
  }
  return { main, bottom }
}
