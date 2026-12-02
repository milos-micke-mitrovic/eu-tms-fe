import { useQuery } from '@apollo/client/react'
import { useMutation } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import { useCallback } from 'react'
import type {
  GetTachographEntriesQuery,
  GetTachographWeeklySummaryQuery,
  GetTachographDriverStatusesQuery,
  GetTachographViolationsQuery,
  GetTachographMonthlySummaryQuery,
  GetTachographComplianceQuery,
  GetTachographTopViolatorsQuery,
  TachographEntry,
  GetTachographComplianceQueryVariables,
  GetTachographDriverStatusesQueryVariables,
  GetTachographEntriesQueryVariables,
  GetTachographMonthlySummaryQueryVariables,
  GetTachographTopViolatorsQueryVariables,
  GetTachographViolationsQueryVariables,
  GetTachographWeeklySummaryQueryVariables,
} from '@/generated/graphql'
import type {
  TachographEntryRequest,
  DddParseResult,
  DddImportResult,
} from '../types'
import { downloadFile } from '@/shared/utils/download-file'
import {
  GET_TACHOGRAPH_ENTRIES,
  GET_TACHOGRAPH_WEEKLY_SUMMARY,
  GET_TACHOGRAPH_DRIVER_STATUSES,
  GET_TACHOGRAPH_VIOLATIONS,
  GET_TACHOGRAPH_MONTHLY_SUMMARY,
  GET_TACHOGRAPH_COMPLIANCE,
  GET_TACHOGRAPH_TOP_VIOLATORS,
} from './tachograph.queries'

// ── GraphQL reads ──────────────────────────────────────

// REST response type for mutations (includes violations in response body)
type TachographEntryResponse = TachographEntry & {
  violations: Array<{
    id: string
    violationType: string
    severity: string
    description?: string | null
  }>
}

export function useTachographEntries(
  driverId: string | number | null,
  from: string,
  to: string
) {
  return useQuery<
    GetTachographEntriesQuery,
    GetTachographEntriesQueryVariables
  >(GET_TACHOGRAPH_ENTRIES, {
    variables: { driverId: String(driverId), from, to },
    skip: !driverId,
  })
}

export function useTachographWeeklySummary(
  driverId: string | number | null,
  weekStart: string
) {
  return useQuery<
    GetTachographWeeklySummaryQuery,
    GetTachographWeeklySummaryQueryVariables
  >(GET_TACHOGRAPH_WEEKLY_SUMMARY, {
    variables: { driverId: String(driverId), weekStart },
    skip: !driverId || !weekStart,
  })
}

export function useTachographDriverStatuses() {
  return useQuery<
    GetTachographDriverStatusesQuery,
    GetTachographDriverStatusesQueryVariables
  >(GET_TACHOGRAPH_DRIVER_STATUSES)
}

export function useTachographViolations(
  driverId: string | number | null,
  from: string,
  to: string
) {
  return useQuery<
    GetTachographViolationsQuery,
    GetTachographViolationsQueryVariables
  >(GET_TACHOGRAPH_VIOLATIONS, {
    variables: { driverId: String(driverId), from, to },
    skip: !driverId,
  })
}

// ── REST mutations ─────────────────────────────────────

const entryMutations = createCrudMutations<
  TachographEntryRequest,
  number,
  TachographEntryResponse
>({
  path: '/tachograph/entries',
  sync: ['tachograph'],
  messages: {
    created: 'tachograph:entry.createSuccess',
    saved: 'tachograph:entry.updateSuccess',
    deleted: 'tachograph:entry.deleteSuccess',
  },
})
export const useCreateTachographEntry = entryMutations.useCreate
export const useUpdateTachographEntry = entryMutations.useUpdate
export const useDeleteTachographEntry = entryMutations.useRemove

export function useConfirmTachographEntry() {
  return useApiMutation({
    mutationFn: (id: number) =>
      httpClient.patch<TachographEntryResponse>(
        `/tachograph/entries/${id}/confirm`
      ),
    sync: ['tachograph'],
    success: 'tachograph:entry.confirmSuccess',
  })
}

// ── Sprint 7: Dashboard GraphQL reads ──────────────────

export function useTachographMonthlySummary(from: string, to: string) {
  return useQuery<
    GetTachographMonthlySummaryQuery,
    GetTachographMonthlySummaryQueryVariables
  >(GET_TACHOGRAPH_MONTHLY_SUMMARY, {
    variables: { from, to },
    skip: !from || !to,
  })
}

export function useTachographCompliance(from: string, to: string) {
  return useQuery<
    GetTachographComplianceQuery,
    GetTachographComplianceQueryVariables
  >(GET_TACHOGRAPH_COMPLIANCE, {
    variables: { from, to },
    skip: !from || !to,
  })
}

export function useTachographTopViolators(from: string, to: string, limit = 5) {
  return useQuery<
    GetTachographTopViolatorsQuery,
    GetTachographTopViolatorsQueryVariables
  >(GET_TACHOGRAPH_TOP_VIOLATORS, {
    variables: { from, to, limit },
    skip: !from || !to,
  })
}

// ── Sprint 7: DDD file operations ─────────────────────

export function usePreviewDdd() {
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      return httpClient.postFormData<DddParseResult>(
        '/tachograph/preview-ddd',
        formData
      )
    },
  })
}

export function useImportDdd() {
  return useApiMutation({
    mutationFn: ({ driverId, file }: { driverId: number; file: File }) => {
      const formData = new FormData()
      formData.append('file', file)
      return httpClient.postFormData<DddImportResult>(
        `/tachograph/upload-ddd/${driverId}`,
        formData
      )
    },
    sync: ['tachographImport'],
  })
}

// ── Sprint 7: PDF download ────────────────────────────

export function useTachographPdfDownload() {
  return useCallback(async (driverId: number, from: string, to: string) => {
    await downloadFile(
      `/tachograph/report/pdf?driverId=${driverId}&from=${from}&to=${to}`,
      `tahograf_${driverId}_${from}_${to}.pdf`
    )
  }, [])
}
