import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import type {
  GlobalSearchQuery,
  GlobalSearchQueryVariables,
} from '@/generated/graphql'

/** Results per record type. */
const PER_TYPE = 5
/** Shorter queries match too much to be useful. */
export const MIN_SEARCH_LENGTH = 2

export const GLOBAL_SEARCH = gql`
  query GlobalSearch($q: String!, $size: Int!) {
    routes(search: $q, size: $size) {
      content {
        id
        internalNumber
        partner {
          name
        }
      }
    }
    vehicles(search: $q, size: $size) {
      content {
        id
        regNumber
        make
        model
      }
    }
    drivers(search: $q, size: $size) {
      content {
        id
        firstName
        lastName
      }
    }
    partners(search: $q, size: $size) {
      content {
        id
        name
        city
      }
    }
    invoices(search: $q, size: $size) {
      content {
        id
        invoiceNumber
        partner {
          name
        }
      }
    }
  }
`

export type SearchHit = {
  id: string
  /** Page that shows the record; `?id=` opens its drawer. */
  path: string
  label: string
  detail?: string
}

export type SearchGroup = {
  key: 'routes' | 'vehicles' | 'drivers' | 'partners' | 'invoices'
  hits: SearchHit[]
}

const join = (...parts: (string | null | undefined)[]) =>
  parts.filter(Boolean).join(' ')

/**
 * Searches orders, vehicles, drivers, partners and invoices in one request.
 * A record type the user may not read comes back as a field error; with
 * `errorPolicy: 'all'` the other groups still show.
 */
export function useGlobalSearch(query: string) {
  const q = query.trim()
  const skip = q.length < MIN_SEARCH_LENGTH
  const { data, previousData, loading } = useQuery<
    GlobalSearchQuery,
    GlobalSearchQueryVariables
  >(GLOBAL_SEARCH, { variables: { q, size: PER_TYPE }, skip })

  // Keep the last results on screen while the next ones load.
  const d = skip ? undefined : (data ?? previousData)
  const groups: SearchGroup[] = [
    {
      key: 'routes',
      hits: (d?.routes?.content ?? []).map((r) => ({
        id: r.id,
        path: `/routes?id=${r.id}`,
        label: r.internalNumber,
        detail: r.partner?.name ?? undefined,
      })),
    },
    {
      key: 'vehicles',
      hits: (d?.vehicles?.content ?? []).map((v) => ({
        id: v.id,
        path: `/vehicles?id=${v.id}`,
        label: v.regNumber,
        detail: join(v.make, v.model) || undefined,
      })),
    },
    {
      key: 'drivers',
      hits: (d?.drivers?.content ?? []).map((dr) => ({
        id: dr.id,
        path: `/drivers?id=${dr.id}`,
        label: join(dr.firstName, dr.lastName),
      })),
    },
    {
      key: 'partners',
      hits: (d?.partners?.content ?? []).map((p) => ({
        id: p.id,
        path: `/partners?id=${p.id}`,
        label: p.name,
        detail: p.city ?? undefined,
      })),
    },
    {
      key: 'invoices',
      hits: (d?.invoices?.content ?? []).map((i) => ({
        id: i.id,
        path: `/invoices?id=${i.id}`,
        label: i.invoiceNumber,
        detail: i.partner?.name ?? undefined,
      })),
    },
  ]
  return { groups, loading: !skip && loading, active: !skip }
}
