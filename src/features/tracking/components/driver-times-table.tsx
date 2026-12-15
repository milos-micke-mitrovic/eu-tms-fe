import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/badge'
import { BodySmall, Caption } from '@/shared/ui/typography'
import { DataTable } from '@/shared/ui/data-table'
import { formatRelative } from '@/shared/utils'
import { drivingLimitsApply, restDeadlinesApply } from '../utils/driving'
import type { CrewRow } from '../types'
import { CrewStateBadge } from './crew-state-badge'
import { RemainingTime } from './remaining-time'

type DriverTimesTableProps = {
  rows: CrewRow[]
  isLoading: boolean
  error: unknown
  onRetry: () => void
  selectedVehicleId: string | null
  onRowClick: (row: CrewRow) => void
}

function useColumns() {
  const { t } = useTranslation('tracking')
  return useMemo<ColumnDef<CrewRow, unknown>[]>(
    () => [
      {
        id: 'driver',
        header: t('columns.driver'),
        meta: { pin: 'left' },
        cell: ({ row: { original: r } }) => (
          <div className="flex flex-col">
            <BodySmall className="font-medium">
              {r.crew.driverName ?? t('unknownDriver')}
            </BodySmall>
            {r.crew.crewSlot === 'CODRIVER' && (
              <Caption color="muted">{t('crewSlots.CODRIVER')}</Caption>
            )}
          </div>
        ),
      },
      {
        id: 'plate',
        header: t('columns.plate'),
        cell: ({ row: { original: r } }) => r.vehicle.plate,
      },
      {
        id: 'state',
        header: t('columns.state'),
        cell: ({ row: { original: r } }) => (
          <div className="flex items-center gap-1">
            <CrewStateBadge state={r.crew.state} />
            {r.crew.stale && <Badge color="muted">{t('stale')}</Badge>}
          </div>
        ),
      },
      {
        id: 'break',
        header: t('columns.break'),
        cell: ({ row: { original: r } }) => (
          <RemainingTime
            seconds={r.crew.untilRestSec}
            applies={!r.crew.stale && drivingLimitsApply(r.crew.state)}
          />
        ),
      },
      {
        id: 'today',
        header: t('columns.today'),
        cell: ({ row: { original: r } }) => (
          <RemainingTime
            seconds={r.crew.todayRemainingSec}
            applies={!r.crew.stale && drivingLimitsApply(r.crew.state)}
          />
        ),
      },
      {
        id: 'week',
        header: t('columns.week'),
        cell: ({ row: { original: r } }) => (
          <RemainingTime
            seconds={r.crew.weekRemainingSec}
            applies={!r.crew.stale && drivingLimitsApply(r.crew.state)}
          />
        ),
      },
      {
        id: 'dailyRest',
        header: t('columns.dailyRest'),
        meta: { hideBelow: 'xl' },
        cell: ({ row: { original: r } }) => (
          <RemainingTime
            seconds={r.crew.nextDailyRestSec}
            applies={!r.crew.stale && restDeadlinesApply(r.crew.state)}
          />
        ),
      },
      {
        id: 'weeklyRest',
        header: t('columns.weeklyRest'),
        meta: { hideBelow: 'xl' },
        cell: ({ row: { original: r } }) => (
          <RemainingTime
            seconds={r.crew.nextWeeklyRestSec}
            applies={!r.crew.stale && restDeadlinesApply(r.crew.state)}
          />
        ),
      },
      {
        id: 'updated',
        header: t('columns.updated'),
        meta: { hideBelow: '2xl' },
        cell: ({ row: { original: r } }) => (
          <Caption color="muted">{formatRelative(r.crew.observedAt)}</Caption>
        ),
      },
    ],
    [t]
  )
}

/** Every driver currently in a truck, with the time left until each limit. */
export function DriverTimesTable({
  rows,
  isLoading,
  error,
  onRetry,
  selectedVehicleId,
  onRowClick,
}: DriverTimesTableProps) {
  const { t } = useTranslation('tracking')
  const columns = useColumns()

  return (
    <DataTable
      aria-label={t('table.label')}
      columns={columns}
      data={rows}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      pagination={false}
      onRowClick={onRowClick}
      getRowId={(r) => r.vehicle.id}
      highlightId={selectedVehicleId}
      emptyText={t('table.empty')}
    />
  )
}
