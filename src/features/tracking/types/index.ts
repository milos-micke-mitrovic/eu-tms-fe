import type {
  GetTelematicsVehiclesQuery,
  GetUnlinkedTelematicsCardsQuery,
  GetVehiclePositionsQuery,
} from '@/generated/graphql'

/** A truck as PratiMe reports it, with its latest position and crew. */
export type TrackedVehicle =
  GetTelematicsVehiclesQuery['telematicsVehicles'][number]

/** Driving/rest times of the driver or co-driver in one truck. */
export type CrewStatus = TrackedVehicle['crew'][number]

/** One row of the driver table: a crew member and the truck they are in. */
export type CrewRow = { vehicle: TrackedVehicle; crew: CrewStatus }

export type UnlinkedCard =
  GetUnlinkedTelematicsCardsQuery['unlinkedTelematicsCards'][number]

export type PositionPoint = GetVehiclePositionsQuery['vehiclePositions'][number]
