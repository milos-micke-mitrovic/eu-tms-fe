import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { useMutation } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import type {
  GetExchangeRatesQuery,
  GetExchangeRatesQueryVariables,
} from '@/generated/graphql'

export const GET_EXCHANGE_RATES = gql`
  query GetExchangeRates($date: Date) {
    exchangeRates(date: $date) {
      currencyCode
      rateToRsd
      rateDate
    }
  }
`

export function useExchangeRates(date?: string) {
  return useQuery<GetExchangeRatesQuery, GetExchangeRatesQueryVariables>(
    GET_EXCHANGE_RATES,
    {
      variables: date ? { date } : {},
    }
  )
}

type ConvertCurrencyRequest = {
  amount: number
  fromCurrency: string
  toCurrency: string
  date?: string
}

type ConvertCurrencyResponse = {
  originalAmount: number
  fromCurrency: string
  toCurrency: string
  convertedAmount: number | null
  exchangeRate: number | null
  rateDate: string
}

export function useConvertCurrency() {
  return useMutation({
    mutationFn: (data: ConvertCurrencyRequest) =>
      httpClient.post<ConvertCurrencyResponse>('/exchange-rates/convert', data),
  })
}

type ManualRateRequest = {
  currencyCode: string
  rateToRsd: number
  rateDate: string
}

export function useManualRateEntry() {
  return useApiMutation({
    mutationFn: (data: ManualRateRequest) =>
      httpClient.post('/exchange-rates/manual', data),
    sync: ['exchangeRates'],
    success: 'common:success.saved',
  })
}

export function useFetchNbsRates() {
  return useApiMutation({
    mutationFn: () => httpClient.post('/exchange-rates/fetch'),
    sync: ['exchangeRates'],
    success: 'finance:exchangeRates.admin.nbsFetched',
  })
}
