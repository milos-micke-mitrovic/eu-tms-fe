import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import type { GetRouteQuery, GetRouteQueryVariables } from '@/generated/graphql'

export const GET_ROUTE = gql`
  query GetRoute($id: ID!) {
    route(id: $id) {
      id
      internalNumber
      routeType
      status
      partnerId
      partner {
        id
        name
        pib
        city
      }
      vehicleId
      vehicle {
        id
        regNumber
        make
        model
      }
      driverId
      driver {
        id
        firstName
        lastName
        phone
      }
      trailerId
      trailerRegNumber
      departureTime
      arrivalTime
      cargoDescription
      cargoType
      cargoWeightKg
      cargoVolumeM3
      price
      currency
      distanceKm
      notes
      stops {
        id
        stopOrder
        stopType
        address
        city
        countryCode
        zipCode
        plannedArrival
        actualArrival
        plannedDeparture
        actualDeparture
        notes
        status
        companyName
        contactName
        contactPhone
        hasProof
      }
      expenses {
        id
        category
        amount
        currency
        exchangeRate
        amountRsd
        description
        expenseDate
        status
      }
      totalExpenseRsd
      profit
    }
  }
`

export function useRouteDetail(id: string | null) {
  return useQuery<GetRouteQuery, GetRouteQueryVariables>(GET_ROUTE, {
    variables: { id: id ?? '' },
    skip: !id,
  })
}
