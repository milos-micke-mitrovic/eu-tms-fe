import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { useMutation } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import type {
  GetPerDiemRatesQuery,
  GetPerDiemRatesQueryVariables,
} from '@/generated/graphql'
import type {
  PerDiemCalculationRequest,
  PerDiemCalculationResponse,
} from '../types'

export const GET_PER_DIEM_RATES = gql`
  query GetPerDiemRates {
    perDiemRates {
      countryCode
      countryNameSr
      dailyAmount
      currency
    }
  }
`

export function usePerDiemRates() {
  return useQuery<GetPerDiemRatesQuery, GetPerDiemRatesQueryVariables>(
    GET_PER_DIEM_RATES
  )
}

export function useCalculatePerDiem() {
  return useMutation({
    mutationFn: (data: PerDiemCalculationRequest) =>
      httpClient.post<PerDiemCalculationResponse>('/per-diem/calculate', data),
  })
}

export function useCalculateAndSavePerDiem() {
  return useApiMutation({
    mutationFn: (data: PerDiemCalculationRequest) =>
      httpClient.post<PerDiemCalculationResponse>(
        '/per-diem/calculate-and-save',
        data
      ),
    sync: ['routeDetail'],
    success: 'common:success.saved',
  })
}
