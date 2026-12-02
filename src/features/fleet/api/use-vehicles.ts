import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { toListResult } from '@/shared/hooks'
import type {
  GetVehiclesQuery,
  GetVehiclesQueryVariables,
  GetVehicleQuery,
  GetVehicleQueryVariables,
} from '@/generated/graphql'
import type { VehicleListItem } from '../types'

export const GET_VEHICLES = gql`
  query GetVehicles(
    $status: String
    $vehicleType: String
    $search: String
    $sortBy: String
    $sortDir: String
    $page: Int
    $size: Int
  ) {
    vehicles(
      status: $status
      vehicleType: $vehicleType
      search: $search
      sortBy: $sortBy
      sortDir: $sortDir
      page: $page
      size: $size
    ) {
      content {
        id
        regNumber
        make
        model
        year
        vehicleType
        fuelType
        ownership
        status
        currentDriverId
        currentDriverName
        odometerKm
      }
      totalElements
      totalPages
      number
      size
    }
  }
`

export const GET_VEHICLE = gql`
  query GetVehicle($id: ID!) {
    vehicle(id: $id) {
      id
      regNumber
      make
      model
      year
      vin
      vehicleType
      fuelType
      ownership
      status
      cargoCapacityKg
      cargoVolumeM3
      avgConsumptionL100km
      odometerKm
      currentDriverId
      currentDriverName
      documents {
        id
        documentType
        originalFilename
        expirationDate
        notes
      }
    }
  }
`

export function useVehicles(filter: GetVehiclesQueryVariables) {
  return useQuery<GetVehiclesQuery, GetVehiclesQueryVariables>(GET_VEHICLES, {
    variables: filter,
  })
}

/** List-page adapter for `useCrudPage`. */
export function useVehicleList(filter: GetVehiclesQueryVariables) {
  const query = useVehicles(filter)
  return toListResult<VehicleListItem>(query, query.data?.vehicles)
}

export function useVehicle(id: string | null) {
  return useQuery<GetVehicleQuery, GetVehicleQueryVariables>(GET_VEHICLE, {
    variables: { id: id ?? '' },
    skip: !id,
  })
}
