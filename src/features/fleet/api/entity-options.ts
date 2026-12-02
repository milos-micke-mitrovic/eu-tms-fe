import type { EntityOptionSource } from '@/shared/components'
import { useVehicle, useVehicles } from './use-vehicles'
import { useDriver, useDrivers } from './use-drivers'

/**
 * Option sources for `<EntitySelect>`: server-side search over ACTIVE
 * vehicles/drivers (first OPTION_PAGE matches), plus a by-id lookup so a
 * selected entity outside that page still shows its label.
 *
 * Trailers have no `search` argument in the GraphQL schema, so trailer
 * pickers still load a fixed page (BE limitation).
 */
const OPTION_PAGE = 50

type VehicleLike = {
  id: string
  regNumber: string
  make?: string | null
  model?: string | null
}
type DriverLike = { id: string; firstName: string; lastName: string }

function makeVehicleSource(
  label: (v: VehicleLike) => string
): EntityOptionSource {
  return {
    useSearch(search) {
      const { data, loading } = useVehicles({
        status: 'ACTIVE',
        search: search || undefined,
        size: OPTION_PAGE,
      })
      const options = (data?.vehicles?.content ?? []).map((v) => ({
        value: String(v.id),
        label: label(v),
      }))
      return { options, loading }
    },
    useOption(id) {
      const { data } = useVehicle(id ?? null)
      const v = data?.vehicle
      return v ? { value: String(v.id), label: label(v) } : undefined
    },
  }
}

/** "BG-123-AA — Volvo FH" */
export const vehicleOptions = makeVehicleSource((v) =>
  `${v.regNumber} — ${v.make ?? ''} ${v.model ?? ''}`.trim()
)
/** "BG-123-AA" */
export const vehicleRegOptions = makeVehicleSource((v) => v.regNumber)

const driverLabel = (d: DriverLike) => `${d.firstName} ${d.lastName}`

/** "Petar Petrović" */
export const driverOptions: EntityOptionSource = {
  useSearch(search) {
    const { data, loading } = useDrivers({
      status: 'ACTIVE',
      search: search || undefined,
      size: OPTION_PAGE,
    })
    const options = (data?.drivers?.content ?? []).map((d) => ({
      value: String(d.id),
      label: driverLabel(d),
    }))
    return { options, loading }
  },
  useOption(id) {
    const { data } = useDriver(id ?? null)
    const d = data?.driver
    return d ? { value: String(d.id), label: driverLabel(d) } : undefined
  },
}
