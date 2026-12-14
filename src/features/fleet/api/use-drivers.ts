import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { toListResult } from '@/shared/hooks'
import type {
  GetDriversQuery,
  GetDriversQueryVariables,
  GetDriverQuery,
  GetDriverQueryVariables,
} from '@/generated/graphql'
import type { DriverListItem } from '../types'

export const GET_DRIVERS = gql`
  query GetDrivers(
    $status: String
    $companyId: ID
    $search: String
    $sortBy: String
    $sortDir: String
    $page: Int
    $size: Int
  ) {
    drivers(
      status: $status
      companyId: $companyId
      search: $search
      sortBy: $sortBy
      sortDir: $sortDir
      page: $page
      size: $size
    ) {
      content {
        id
        firstName
        lastName
        jmbg
        phone
        licenseCategories
        status
        vehicleId
        vehicleRegNumber
      }
      totalElements
      totalPages
      number
      size
    }
  }
`

export const GET_DRIVER = gql`
  query GetDriver($id: ID!) {
    driver(id: $id) {
      id
      firstName
      lastName
      jmbg
      phone
      email
      birthDate
      licenseNumber
      licenseCategories
      adrCertificate
      adrExpiry
      healthCheckExpiry
      employmentDate
      status
      companyId
      vehicleId
      vehicleRegNumber
      tachoCardNumber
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

export function useDrivers(filter: GetDriversQueryVariables) {
  return useQuery<GetDriversQuery, GetDriversQueryVariables>(GET_DRIVERS, {
    variables: filter,
  })
}

/** List-page adapter for `useCrudPage`. */
export function useDriverList(filter: GetDriversQueryVariables) {
  const query = useDrivers(filter)
  return toListResult<DriverListItem>(query, query.data?.drivers)
}

export function useDriver(id: string | null) {
  return useQuery<GetDriverQuery, GetDriverQueryVariables>(GET_DRIVER, {
    variables: { id: id ?? '' },
    skip: !id,
  })
}
