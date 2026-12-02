import { useQuery } from '@apollo/client/react'
import { useQuery as useTanstackQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import { downloadFile } from '@/shared/utils/download-file'
import type {
  GetPayrollsByMonthQuery,
  GetPayrollSummaryQuery,
  GetPayrollHistoryQuery,
  GetDriverAdvancesQuery,
  GetDriverAdvancesQueryVariables,
  GetPayrollHistoryQueryVariables,
  GetPayrollSummaryQueryVariables,
  GetPayrollsByMonthQueryVariables,
} from '@/generated/graphql'
import type {
  DriverSalaryConfig,
  DriverSalaryConfigRequest,
  DriverAdvanceRequest,
  PayrollAdjustmentRequest,
  Payroll,
} from '../types'
import {
  GET_PAYROLLS_BY_MONTH,
  GET_PAYROLL_SUMMARY,
  GET_PAYROLL_HISTORY,
  GET_DRIVER_ADVANCES,
} from './payroll.queries'

// ── GraphQL reads ──────────────────────────

export function usePayrollsByMonth(monthYear: string) {
  return useQuery<GetPayrollsByMonthQuery, GetPayrollsByMonthQueryVariables>(
    GET_PAYROLLS_BY_MONTH,
    {
      variables: { monthYear },
      skip: !monthYear,
    }
  )
}

export function usePayrollSummary(monthYear: string) {
  return useQuery<GetPayrollSummaryQuery, GetPayrollSummaryQueryVariables>(
    GET_PAYROLL_SUMMARY,
    {
      variables: { monthYear },
      skip: !monthYear,
    }
  )
}

export function usePayrollHistory(driverId: string | number | null) {
  return useQuery<GetPayrollHistoryQuery, GetPayrollHistoryQueryVariables>(
    GET_PAYROLL_HISTORY,
    {
      variables: { driverId: String(driverId) },
      skip: !driverId,
    }
  )
}

export function useDriverAdvancesGql(
  driverId: string | number | null,
  from: string,
  to: string
) {
  return useQuery<GetDriverAdvancesQuery, GetDriverAdvancesQueryVariables>(
    GET_DRIVER_ADVANCES,
    {
      variables: { driverId: String(driverId), from, to },
      skip: !driverId,
    }
  )
}

// ── REST reads (TanStack Query) ────────────

export function useSalaryConfigs(driverId: number | null) {
  return useTanstackQuery({
    queryKey: ['salary-config', driverId],
    queryFn: () =>
      httpClient.get<DriverSalaryConfig[]>(
        `/payroll/salary-config/driver/${driverId}`
      ),
    enabled: !!driverId,
  })
}

export function useUnsettledAdvances(driverId: number | null) {
  return useTanstackQuery({
    queryKey: ['advances', 'unsettled', driverId],
    queryFn: () =>
      httpClient.get<import('../types').DriverAdvance[]>(
        `/payroll/advances/driver/${driverId}/unsettled`
      ),
    enabled: !!driverId,
  })
}

// ── REST mutations ─────────────────────────

// Salary config
const salaryConfigMutations = createCrudMutations<
  DriverSalaryConfigRequest,
  number,
  DriverSalaryConfig
>({
  path: '/payroll/salary-config',
  sync: ['salaryConfig'],
  messages: {
    created: 'payroll:toast.configSaved',
    saved: 'payroll:toast.configUpdated',
    deleted: 'payroll:toast.configDeleted',
  },
})
export const useCreateSalaryConfig = salaryConfigMutations.useCreate
export const useUpdateSalaryConfig = salaryConfigMutations.useUpdate
export const useDeleteSalaryConfig = salaryConfigMutations.useRemove

// Advances
const advanceMutations = createCrudMutations<DriverAdvanceRequest, number>({
  path: '/payroll/advances',
  sync: ['advances'],
  messages: {
    created: 'payroll:toast.advanceSaved',
    saved: false,
    deleted: 'payroll:toast.advanceDeleted',
  },
})
export const useCreateAdvance = advanceMutations.useCreate
export const useUpdateAdvance = advanceMutations.useUpdate
export const useDeleteAdvance = advanceMutations.useRemove

// Payroll operations
export function useGeneratePayroll() {
  return useApiMutation({
    mutationFn: ({ driverId, month }: { driverId: number; month: string }) =>
      httpClient.post<Payroll>(
        `/payroll/generate?driverId=${driverId}&month=${month}`
      ),
    sync: ['payroll'],
    success: 'payroll:toast.generated',
  })
}

export function useGenerateAllPayrolls() {
  const { t } = useTranslation('payroll')
  return useApiMutation({
    mutationFn: (month: string) =>
      httpClient.post<Payroll[]>(`/payroll/generate-all?month=${month}`),
    sync: ['payroll'],
    success: (data) =>
      t('toast.generatedAll', { count: Array.isArray(data) ? data.length : 0 }),
  })
}

export function useRecalculatePayroll() {
  return useApiMutation({
    mutationFn: (id: number) =>
      httpClient.post<Payroll>(`/payroll/${id}/recalculate`),
    sync: ['payroll'],
    success: 'payroll:toast.recalculated',
  })
}

export function useAdjustPayroll() {
  return useApiMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number
      data: PayrollAdjustmentRequest
    }) => httpClient.put<Payroll>(`/payroll/${id}/adjust`, data),
    sync: ['payroll'],
    success: 'payroll:toast.adjusted',
  })
}

export function useConfirmPayroll() {
  return useApiMutation({
    mutationFn: (id: number) =>
      httpClient.patch<Payroll>(`/payroll/${id}/confirm`),
    sync: ['payroll'],
    success: 'payroll:toast.confirmed',
  })
}

export function useMarkPayrollPaid() {
  return useApiMutation({
    mutationFn: (id: number) =>
      httpClient.patch<Payroll>(`/payroll/${id}/paid`),
    sync: ['payroll'],
    success: 'payroll:toast.markedPaid',
  })
}

// PDF download
export function usePayslipDownload() {
  return useCallback(async (payrollId: number) => {
    await downloadFile(
      `/payroll/${payrollId}/payslip`,
      `obracun_${payrollId}.pdf`
    )
  }, [])
}
