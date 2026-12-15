import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MapPinOff } from 'lucide-react'
import { usePageTitle } from '@/shared/hooks'
import { EmptyState, FilterBar, PageHeader } from '@/shared/components'
import { Select } from '@/shared/ui/select/select'
import { Caption } from '@/shared/ui/typography'
import {
  useTelematicsVehicles,
  useVehiclePositions,
} from '../api/use-telematics'
import { FleetMap } from '../components/fleet-map'
import { DriverTimesTable } from '../components/driver-times-table'
import {
  HISTORY_RANGE_HOURS,
  HISTORY_RANGES,
  SelectedVehiclePanel,
} from '../components/selected-vehicle-panel'
import { UnlinkedCardsPanel } from '../components/unlinked-cards-panel'
import { crewSeverity, markerStatus, type MarkerStatus } from '../utils/driving'
import type { CrewRow } from '../types'

const FILTERS = ['all', 'attention', 'driving'] as const

function oneOf<T extends string>(
  values: readonly T[],
  value: string | null,
  fallback: T
): T {
  return values.includes(value as T) ? (value as T) : fallback
}

/** Live positions of all trucks and every driver's remaining driving/rest time. */
export function TrackingPage() {
  const { t } = useTranslation('tracking')
  usePageTitle(t('title'))

  // Selection and filters live in the URL, so notifications can deep-link
  // (`/tracking?vehicle=<id>`) and a reload keeps the view.
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('vehicle')
  const filter = oneOf(FILTERS, params.get('filter'), 'all')
  const range = oneOf(HISTORY_RANGES, params.get('range'), '24h')
  const setParam = useCallback(
    (key: string, value: string | null) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value == null) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true }
      ),
    [setParams]
  )

  const { data, loading, error, refetch } = useTelematicsVehicles()
  const vehicles = useMemo(() => data?.telematicsVehicles ?? [], [data])
  const selected = vehicles.find((v) => v.id === selectedId)

  // Fixed per selection and range: a moving `to` would refetch on every render.
  const historyWindow = useMemo(() => {
    const to = new Date()
    const from = new Date(to.getTime() - HISTORY_RANGE_HOURS[range] * 3600_000)
    return { from: from.toISOString(), to: to.toISOString() }
  }, [range, selectedId])
  const history = useVehiclePositions(
    selected?.vehicleId,
    historyWindow.from,
    historyWindow.to
  )

  const counts = useMemo(() => {
    const c: Record<MarkerStatus, number> = {
      driving: 0,
      stopped: 0,
      offline: 0,
    }
    for (const v of vehicles) c[markerStatus(v)]++
    return c
  }, [vehicles])

  const rows = useMemo<CrewRow[]>(() => {
    const all = vehicles.flatMap((vehicle) =>
      vehicle.crew.map((crew) => ({ vehicle, crew }))
    )
    if (filter === 'driving')
      return all.filter((r) => r.crew.state === 'DRIVING')
    if (filter === 'attention') {
      return all.filter((r) => {
        const s = crewSeverity(r.crew)
        return s === 'warning' || s === 'critical' || s === 'passed'
      })
    }
    return all
  }, [vehicles, filter])

  const select = (id: string | null) => setParam('vehicle', id)
  const noData = !loading && !error && vehicles.length === 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />

      {noData ? (
        <EmptyState
          icon={MapPinOff}
          title={t('empty.title')}
          description={t('empty.description')}
        />
      ) : (
        <>
          <Caption color="muted" aria-live="polite">
            {t('legend.summary', {
              driving: counts.driving,
              stopped: counts.stopped,
              offline: counts.offline,
            })}
          </Caption>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <FleetMap
                vehicles={vehicles}
                selectedId={selectedId}
                onSelect={select}
                history={
                  selected?.vehicleId
                    ? (history.data?.vehiclePositions ?? [])
                    : []
                }
              />
            </div>
            <div className="flex flex-col gap-4">
              <SelectedVehiclePanel
                vehicle={selected}
                range={range}
                onRangeChange={(r) => setParam('range', r === '24h' ? null : r)}
                historyCount={history.data?.vehiclePositions.length ?? 0}
                historyLoading={history.loading}
                onClose={() => select(null)}
              />
              <UnlinkedCardsPanel />
            </div>
          </div>

          <FilterBar>
            <Select
              aria-label={t('filter.label')}
              className="w-56"
              options={FILTERS.map((f) => ({
                value: f,
                label: t(`filter.${f}`),
              }))}
              value={filter}
              onChange={(v) => setParam('filter', v === 'all' ? null : v)}
            />
          </FilterBar>

          <DriverTimesTable
            rows={rows}
            isLoading={loading && vehicles.length === 0}
            error={error}
            onRetry={() => void refetch()}
            selectedVehicleId={selectedId}
            onRowClick={(r) => select(r.vehicle.id)}
          />
        </>
      )}
    </div>
  )
}
