import { useQuery } from '@apollo/client/react'
import { useQuery as useTanstackQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import type {
  GetCollectionDashboardQuery,
  GetDebtorsSummaryQuery,
  GetInvoicePaymentsQuery,
  GetInvoiceRemindersQuery,
  GetPartnerRemindersQuery,
  GetCollectionDashboardQueryVariables,
  GetDebtorsSummaryQueryVariables,
  GetInvoicePaymentsQueryVariables,
  GetInvoiceRemindersQueryVariables,
  GetPartnerRemindersQueryVariables,
} from '@/generated/graphql'
import type {
  InvoicePayment,
  InvoicePaymentRequest,
  SendReminderRequest,
  CollectionRule,
  CollectionRuleRequest,
} from '../types'
import {
  GET_COLLECTION_DASHBOARD,
  GET_DEBTORS_SUMMARY,
  GET_INVOICE_PAYMENTS,
  GET_INVOICE_REMINDERS,
  GET_PARTNER_REMINDERS,
} from './collections.queries'

// ── GraphQL reads ──────────────────────────

export function useCollectionDashboard() {
  return useQuery<
    GetCollectionDashboardQuery,
    GetCollectionDashboardQueryVariables
  >(GET_COLLECTION_DASHBOARD)
}

export function useDebtorsSummary(limit = 10) {
  return useQuery<GetDebtorsSummaryQuery, GetDebtorsSummaryQueryVariables>(
    GET_DEBTORS_SUMMARY,
    {
      variables: { limit },
    }
  )
}

export function useInvoicePayments(invoiceId: string | null) {
  return useQuery<GetInvoicePaymentsQuery, GetInvoicePaymentsQueryVariables>(
    GET_INVOICE_PAYMENTS,
    {
      variables: { invoiceId: String(invoiceId) },
      skip: !invoiceId,
    }
  )
}

export function useInvoiceReminders(invoiceId: string | null) {
  return useQuery<GetInvoiceRemindersQuery, GetInvoiceRemindersQueryVariables>(
    GET_INVOICE_REMINDERS,
    {
      variables: { invoiceId: String(invoiceId) },
      skip: !invoiceId,
    }
  )
}

export function usePartnerReminders(partnerId: string | null) {
  return useQuery<GetPartnerRemindersQuery, GetPartnerRemindersQueryVariables>(
    GET_PARTNER_REMINDERS,
    {
      variables: { partnerId: String(partnerId) },
      skip: !partnerId,
    }
  )
}

// ── REST reads (TanStack Query) ────────────

export function useCollectionRules() {
  return useTanstackQuery({
    queryKey: ['collection-rules'],
    queryFn: () => httpClient.get<CollectionRule[]>('/collections/rules'),
  })
}

// ── REST mutations ─────────────────────────

const paymentMutations = createCrudMutations<
  InvoicePaymentRequest,
  number,
  InvoicePayment
>({
  path: '/collections/payments',
  sync: ['collectionPayments'],
  messages: {
    created: 'collections:toast.paymentRecorded',
    saved: 'collections:toast.paymentUpdated',
    deleted: 'collections:toast.paymentDeleted',
  },
})
export const useRecordPayment = paymentMutations.useCreate
export const useUpdatePayment = paymentMutations.useUpdate
export const useDeletePayment = paymentMutations.useRemove

export function useSendReminder() {
  return useApiMutation({
    mutationFn: (data: SendReminderRequest) =>
      httpClient.post('/collections/reminders', data),
    sync: ['collectionReminders'],
    success: 'collections:toast.reminderSent',
  })
}

const ruleMutations = createCrudMutations<
  CollectionRuleRequest,
  number,
  CollectionRule
>({
  path: '/collections/rules',
  sync: ['collectionRules'],
  messages: {
    created: 'collections:toast.ruleCreated',
    saved: 'collections:toast.ruleUpdated',
    deleted: 'collections:toast.ruleDeleted',
  },
})
export const useCreateRule = ruleMutations.useCreate
export const useUpdateRule = ruleMutations.useUpdate
export const useDeleteRule = ruleMutations.useRemove
