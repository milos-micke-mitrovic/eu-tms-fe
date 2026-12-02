import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { toListResult } from '@/shared/hooks'
import type {
  GetInvoicesQuery,
  GetInvoicesQueryVariables,
  GetInvoiceQuery,
  GetInvoiceQueryVariables,
} from '@/generated/graphql'

/** An invoice row as returned by the list query */
export type InvoiceListItem = GetInvoicesQuery['invoices']['content'][number]

export const GET_INVOICES = gql`
  query GetInvoices(
    $status: String
    $partnerId: ID
    $dateFrom: Date
    $dateTo: Date
    $search: String
    $sortBy: String
    $sortDir: String
    $page: Int
    $size: Int
  ) {
    invoices(
      status: $status
      partnerId: $partnerId
      dateFrom: $dateFrom
      dateTo: $dateTo
      search: $search
      sortBy: $sortBy
      sortDir: $sortDir
      page: $page
      size: $size
    ) {
      content {
        id
        invoiceNumber
        paymentStatus
        partner {
          id
          name
          pib
        }
        invoiceDate
        dueDate
        currency
        total
      }
      totalElements
      totalPages
      number
      size
    }
  }
`

export const GET_INVOICE = gql`
  query GetInvoice($id: ID!) {
    invoice(id: $id) {
      id
      invoiceNumber
      partnerId
      partner {
        id
        name
        pib
        city
        address
      }
      invoiceDate
      dueDate
      currency
      subtotal
      vatRate
      vatAmount
      total
      paymentStatus
      items {
        id
        description
        quantity
        unit
        unitPrice
        total
      }
      relatedRouteIds
      notes
      createdAt
    }
  }
`

export function useInvoices(filter: GetInvoicesQueryVariables) {
  return useQuery<GetInvoicesQuery, GetInvoicesQueryVariables>(GET_INVOICES, {
    variables: filter,
  })
}

/** List-page adapter for `useCrudPage`. */
export function useInvoiceList(filter: GetInvoicesQueryVariables) {
  const query = useInvoices(filter)
  return toListResult<InvoiceListItem>(query, query.data?.invoices)
}

export function useInvoice(id: string | null) {
  return useQuery<GetInvoiceQuery, GetInvoiceQueryVariables>(GET_INVOICE, {
    variables: { id: id ?? '' },
    skip: !id,
  })
}
