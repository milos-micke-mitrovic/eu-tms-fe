import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { apolloClient } from '@/shared/api/apollo-client'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import { GET_DRIVER } from '@/features/fleet/api/use-drivers'
import { driverDetailToRequest } from '@/features/fleet/api/driver-request'
import type {
  GetDriverQuery,
  GetDriverQueryVariables,
  GetTelematicsVehiclesQuery,
  GetTelematicsVehiclesQueryVariables,
  GetUnlinkedTelematicsCardsQuery,
  GetUnlinkedTelematicsCardsQueryVariables,
  GetVehiclePositionsQuery,
  GetVehiclePositionsQueryVariables,
} from '@/generated/graphql'

/** The backend reads PratiMe every 3 minutes; once a minute is plenty here. */
export const TRACKING_POLL_MS = 60_000

export const GET_TELEMATICS_VEHICLES = gql`
  query GetTelematicsVehicles {
    telematicsVehicles {
      id
      vehicleId
      plate
      motionState
      hasTacho
      latitude
      longitude
      speedKmh
      heading
      fixAt
      country
      address
      lastSuccessAt
      stale
      crew {
        crewSlot
        plate
        driverId
        driverName
        cardNumber
        state
        cardInserted
        drivingNowSec
        untilRestSec
        todayCurrentSec
        todayRemainingSec
        weekCurrentSec
        weekRemainingSec
        nextDailyRestAt
        nextDailyRestSec
        nextWeeklyRestAt
        nextWeeklyRestSec
        drivingExtensionsUsed
        drivingExtensionsMax
        reducedRestsUsed
        reducedRestsMax
        observedAt
        stale
      }
    }
  }
`

export const GET_VEHICLE_POSITIONS = gql`
  query GetVehiclePositions($vehicleId: ID!, $from: DateTime!, $to: DateTime!) {
    vehiclePositions(vehicleId: $vehicleId, from: $from, to: $to) {
      latitude
      longitude
      speedKmh
      heading
      fixAt
    }
  }
`

export const GET_UNLINKED_TELEMATICS_CARDS = gql`
  query GetUnlinkedTelematicsCards {
    unlinkedTelematicsCards {
      plate
      crewSlot
      cardNumber
      driverName
      state
      cardInserted
      observedAt
      stale
    }
  }
`

export function useTelematicsVehicles() {
  return useQuery<
    GetTelematicsVehiclesQuery,
    GetTelematicsVehiclesQueryVariables
  >(GET_TELEMATICS_VEHICLES, { pollInterval: TRACKING_POLL_MS })
}

/** Route history of a fleet vehicle (`vehicleId`, not the PratiMe id). */
export function useVehiclePositions(
  vehicleId: string | null | undefined,
  from: string,
  to: string
) {
  return useQuery<GetVehiclePositionsQuery, GetVehiclePositionsQueryVariables>(
    GET_VEHICLE_POSITIONS,
    { variables: { vehicleId: vehicleId ?? '', from, to }, skip: !vehicleId }
  )
}

export function useUnlinkedTelematicsCards() {
  return useQuery<
    GetUnlinkedTelematicsCardsQuery,
    GetUnlinkedTelematicsCardsQueryVariables
  >(GET_UNLINKED_TELEMATICS_CARDS, { pollInterval: TRACKING_POLL_MS })
}

export type LinkTachoCardVars = { driverId: string; cardNumber: string }

/**
 * Gives a driver a tachograph card. `PUT /drivers/{id}` replaces the whole
 * driver, so the current record is loaded first and sent back unchanged apart
 * from the card.
 */
export function useLinkTachoCard() {
  return useApiMutation<unknown, LinkTachoCardVars>({
    mutationFn: async ({ driverId, cardNumber }) => {
      const { data } = await apolloClient.query<
        GetDriverQuery,
        GetDriverQueryVariables
      >({
        query: GET_DRIVER,
        variables: { id: driverId },
        fetchPolicy: 'network-only',
      })
      if (!data?.driver) throw new Error(`Driver ${driverId} not found`)
      return httpClient.put(`/drivers/${driverId}`, {
        ...driverDetailToRequest(data.driver),
        tachoCardNumber: cardNumber,
      })
    },
    sync: ['drivers', 'telematics'],
    success: 'tracking:link.success',
  })
}
