import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { apolloClient } from './apollo-client'

/**
 * Read/write cache sync — the ONE place that knows what to refresh after a
 * REST write. Reads go through Apollo (GraphQL) or TanStack (REST), writes go
 * through TanStack mutations; after a write we refetch the Apollo operations
 * (by operation name) and invalidate the TanStack keys listed here.
 *
 * Only *active* Apollo queries are refetched, so listing both the list and the
 * detail query of a resource is free (and avoids Apollo's "unknown query"
 * warning when the detail drawer isn't open).
 */
export type SyncTarget = {
  /** Apollo operation names, e.g. `GetVehicles`. */
  gql?: readonly string[]
  /** TanStack query keys (prefix match). */
  keys?: readonly QueryKey[]
}

export const RESOURCE_SYNC = {
  vehicles: { gql: ['GetVehicles', 'GetVehicle'] },
  drivers: { gql: ['GetDrivers', 'GetDriver'] },
  /** Live tracking (PratiMe). A linked card shows up after the backend's next poll. */
  telematics: { gql: ['GetTelematicsVehicles', 'GetUnlinkedTelematicsCards'] },
  trailers: { gql: ['GetTrailers'] },
  partners: { gql: ['GetPartners'] },
  routes: { gql: ['GetRoutes', 'GetRoute'] },
  /** Route sub-resources (expenses, per-diem) live on the route detail. */
  routeDetail: { gql: ['GetRoute'] },
  expenses: { gql: ['GetRoute', 'ExpenseSummary'] },
  invoices: { gql: ['GetInvoices', 'GetInvoice'] },
  exchangeRates: { gql: ['GetExchangeRates'] },
  permits: { keys: [['permits']], gql: ['Dashboard'] },
  tenants: { keys: [['tenants']] },
  fuelTanks: { gql: ['GetFuelTanks'] },
  fuelTransactions: { gql: ['GetFuelTanks'], keys: [['fuel']] },
  salaryConfig: { keys: [['salary-config']] },
  advances: { keys: [['advances']], gql: ['GetDriverAdvances'] },
  payroll: { gql: ['GetPayrollsByMonth', 'GetPayrollSummary'] },
  collectionPayments: {
    gql: ['GetCollectionDashboard', 'GetDebtorsSummary', 'GetInvoicePayments'],
  },
  collectionReminders: {
    gql: [
      'GetCollectionDashboard',
      'GetDebtorsSummary',
      'GetInvoiceReminders',
      'GetPartnerReminders',
    ],
  },
  collectionRules: { keys: [['collection-rules']] },
  tachograph: {
    gql: [
      'GetTachographEntries',
      'GetTachographDriverStatuses',
      'GetTachographWeeklySummary',
    ],
  },
  tachographImport: {
    gql: [
      'GetTachographEntries',
      'GetTachographDriverStatuses',
      'GetTachographMonthlySummary',
    ],
  },
  notifications: { keys: [['notifications']] },
  travelOrders: { keys: [['travelOrders']] },
  cmr: { keys: [['cmr']] },
} as const satisfies Record<string, SyncTarget>

export type Resource = keyof typeof RESOURCE_SYNC

/** A registered resource name or an ad-hoc target (e.g. a parametrised key). */
export type SyncSpec = Resource | SyncTarget

export function syncResources(
  specs: readonly SyncSpec[],
  queryClient: QueryClient
) {
  const names = new Set<string>()
  for (const spec of specs) {
    const target: SyncTarget =
      typeof spec === 'string' ? RESOURCE_SYNC[spec] : spec
    target.gql?.forEach((n) => names.add(n))
    target.keys?.forEach(
      (queryKey) => void queryClient.invalidateQueries({ queryKey })
    )
  }
  if (names.size === 0) return
  const active = new Set<string>()
  for (const q of apolloClient.getObservableQueries('active')) {
    if (q.queryName) active.add(q.queryName)
  }
  const include = [...names].filter((n) => active.has(n))
  if (include.length > 0) void apolloClient.refetchQueries({ include })
}
