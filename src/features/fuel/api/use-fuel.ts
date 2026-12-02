import { gql } from '@apollo/client'
import { useQuery as useApolloQuery } from '@apollo/client/react'
import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import type {
  GetFuelTanksQuery,
  GetFuelTanksQueryVariables,
} from '@/generated/graphql'
import type {
  FuelTank,
  FuelTankRequest,
  FuelTransaction,
  FuelTransactionRequest,
} from '../types'

// GraphQL for reading tanks
export const GET_FUEL_TANKS = gql`
  query GetFuelTanks {
    fuelTanks {
      id
      name
      capacityLiters
      currentLevelLiters
      fuelType
      location
      percentFull
    }
  }
`

export function useFuelTanks() {
  return useApolloQuery<GetFuelTanksQuery, GetFuelTanksQueryVariables>(
    GET_FUEL_TANKS
  )
}

// REST for transactions (simple list, no GraphQL needed)
const fuelKeys = {
  all: ['fuel'] as const,
  transactions: (tankId?: number) =>
    [...fuelKeys.all, 'transactions', tankId] as const,
}

export function useFuelTransactions(tankId?: number) {
  return useQuery({
    queryKey: fuelKeys.transactions(tankId),
    queryFn: () => {
      const url = tankId
        ? `/fuel-tanks/${tankId}/transactions`
        : '/fuel-tanks/transactions'
      return httpClient.get<FuelTransaction[]>(url)
    },
    enabled: tankId !== undefined,
  })
}

// REST mutations
export function useCreateFuelTank() {
  return useApiMutation({
    mutationFn: (data: FuelTankRequest) =>
      httpClient.post<FuelTank>('/fuel-tanks', data),
    sync: ['fuelTanks'],
    success: 'common:success.created',
  })
}

export function useCreateFuelTransaction() {
  return useApiMutation({
    mutationFn: (data: FuelTransactionRequest) =>
      httpClient.post<FuelTransaction>('/fuel-tanks/transactions', data),
    sync: ['fuelTransactions'],
    success: 'common:success.created',
  })
}
