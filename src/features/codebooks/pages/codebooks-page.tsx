import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check, Minus, Plus } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/shared/hooks'
import { useAuth } from '@/features/auth'
import { PageHeader } from '@/shared/components'
import { Button } from '@/shared/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/tabs'
import { DataTableColumnHeader } from '@/shared/ui/data-table/data-table-column-header'
import {
  trailerTypesApi,
  vehicleTypesApi,
  cargoTypesApi,
  placesApi,
  nhmCodesApi,
} from '../api/use-codebooks'
import { CodebookSection } from '../components/codebook-section'
import { TrailerTypeForm } from '../components/trailer-type-form'
import { VehicleTypeForm } from '../components/vehicle-type-form'
import { CargoTypeForm } from '../components/cargo-type-form'
import { PlaceForm } from '../components/place-form'
import { NhmCodeForm } from '../components/nhm-code-form'
import { NhmImportButton } from '../components/nhm-import-button'
import type {
  TrailerType,
  VehicleType,
  CargoType,
  Place,
  NhmCode,
} from '../types'

function BoolCell({ value }: { value: boolean }) {
  return value ? (
    <Check className="text-success size-4" />
  ) : (
    <Minus className="text-muted-foreground size-4" />
  )
}

const codeCell = (code: string) => (
  <span className="font-mono text-sm">{code}</span>
)

const TABS = [
  'trailer-types',
  'vehicle-types',
  'cargo-types',
  'places',
  'nhm-codes',
]

export function CodebooksPage() {
  const { t } = useTranslation('codebooks')
  usePageTitle(t('title'))
  const { user } = useAuth()
  const canWrite = user?.role === 'ADMIN'
  // Active tab lives in the URL (`?tab=places`); switching tabs drops the
  // previous tab's table params (page, sort, filters, `?id=`).
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab')
  const tab = tabParam && TABS.includes(tabParam) ? tabParam : TABS[0]
  const [createOpen, setCreateOpen] = useState(false)

  const trailerColumns: ColumnDef<TrailerType>[] = [
    {
      accessorKey: 'code',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.code')} />
      ),
      cell: ({ row }) => codeCell(row.original.code),
    },
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.name')} />
      ),
    },
    {
      accessorKey: 'description',
      header: t('fields.description'),
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.description || '—'}
        </span>
      ),
    },
  ]

  const vehicleColumns: ColumnDef<VehicleType>[] = [
    {
      accessorKey: 'code',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.code')} />
      ),
      cell: ({ row }) => codeCell(row.original.code),
    },
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.name')} />
      ),
    },
  ]

  const cargoColumns: ColumnDef<CargoType>[] = [
    {
      accessorKey: 'code',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.code')} />
      ),
      cell: ({ row }) => codeCell(row.original.code),
    },
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.name')} />
      ),
    },
    {
      accessorKey: 'adr',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('cargoTypes.adr')} />
      ),
      cell: ({ row }) => <BoolCell value={row.original.adr} />,
      size: 90,
    },
    {
      accessorKey: 'gmpFood',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={t('cargoTypes.gmpFood')}
        />
      ),
      cell: ({ row }) => <BoolCell value={row.original.gmpFood} />,
      size: 120,
    },
  ]

  const placeColumns: ColumnDef<Place>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.name')} />
      ),
    },
    {
      accessorKey: 'postalCode',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('places.postalCode')} />
      ),
      cell: ({ row }) => row.original.postalCode || '—',
    },
    {
      accessorKey: 'countryCode',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={t('places.countryCode')}
        />
      ),
      cell: ({ row }) => codeCell(row.original.countryCode),
      size: 120,
    },
  ]

  const nhmColumns: ColumnDef<NhmCode>[] = [
    {
      accessorKey: 'code',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.code')} />
      ),
      cell: ({ row }) => codeCell(row.original.code),
    },
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('fields.name')} />
      ),
    },
    {
      accessorKey: 'description',
      header: t('fields.description'),
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.description || '—'}
        </span>
      ),
    },
  ]

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => {
        setParams({ tab: v })
        setCreateOpen(false)
      }}
      className="flex max-h-full min-h-0 flex-1 flex-col gap-6"
    >
      <PageHeader
        title={t('title')}
        action={
          canWrite ? (
            <div className="flex gap-2">
              {tab === 'nhm-codes' && <NhmImportButton />}
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="mr-2 size-4" />
                {t('common:actions.add')}
              </Button>
            </div>
          ) : undefined
        }
        tabs={
          <TabsList>
            <TabsTrigger value="trailer-types">
              {t('trailerTypes.tab')}
            </TabsTrigger>
            <TabsTrigger value="vehicle-types">
              {t('vehicleTypes.tab')}
            </TabsTrigger>
            <TabsTrigger value="cargo-types">{t('cargoTypes.tab')}</TabsTrigger>
            <TabsTrigger value="places">{t('places.tab')}</TabsTrigger>
            <TabsTrigger value="nhm-codes">{t('nhm.tab')}</TabsTrigger>
          </TabsList>
        }
      />

      <TabsContent value="trailer-types">
        <CodebookSection
          api={trailerTypesApi}
          dataColumns={trailerColumns}
          getRowName={(r) => r.name}
          detailRows={(r) => [
            { label: t('fields.code'), value: codeCell(r.code) },
            { label: t('fields.name'), value: r.name },
            { label: t('fields.description'), value: r.description || '—' },
          ]}
          renderForm={(p) => <TrailerTypeForm {...p} />}
          createOpen={createOpen}
          onCreateOpenChange={setCreateOpen}
        />
      </TabsContent>

      <TabsContent value="vehicle-types">
        <CodebookSection
          api={vehicleTypesApi}
          dataColumns={vehicleColumns}
          getRowName={(r) => r.name}
          detailRows={(r) => [
            { label: t('fields.code'), value: codeCell(r.code) },
            { label: t('fields.name'), value: r.name },
          ]}
          renderForm={(p) => <VehicleTypeForm {...p} />}
          createOpen={createOpen}
          onCreateOpenChange={setCreateOpen}
        />
      </TabsContent>

      <TabsContent value="cargo-types">
        <CodebookSection
          api={cargoTypesApi}
          dataColumns={cargoColumns}
          getRowName={(r) => r.name}
          detailRows={(r) => [
            { label: t('fields.code'), value: codeCell(r.code) },
            { label: t('fields.name'), value: r.name },
            { label: t('cargoTypes.adr'), value: <BoolCell value={r.adr} /> },
            {
              label: t('cargoTypes.gmpFood'),
              value: <BoolCell value={r.gmpFood} />,
            },
          ]}
          renderForm={(p) => <CargoTypeForm {...p} />}
          createOpen={createOpen}
          onCreateOpenChange={setCreateOpen}
        />
      </TabsContent>

      <TabsContent value="places">
        <CodebookSection
          api={placesApi}
          dataColumns={placeColumns}
          getRowName={(r) => r.name}
          detailRows={(r) => [
            { label: t('fields.name'), value: r.name },
            { label: t('places.postalCode'), value: r.postalCode || '—' },
            {
              label: t('places.countryCode'),
              value: codeCell(r.countryCode),
            },
          ]}
          renderForm={(p) => <PlaceForm {...p} />}
          createOpen={createOpen}
          onCreateOpenChange={setCreateOpen}
        />
      </TabsContent>

      <TabsContent value="nhm-codes">
        <CodebookSection
          api={nhmCodesApi}
          dataColumns={nhmColumns}
          getRowName={(r) => r.name}
          detailRows={(r) => [
            { label: t('fields.code'), value: codeCell(r.code) },
            { label: t('fields.name'), value: r.name },
            { label: t('fields.description'), value: r.description || '—' },
          ]}
          renderForm={(p) => <NhmCodeForm {...p} />}
          createOpen={createOpen}
          onCreateOpenChange={setCreateOpen}
        />
      </TabsContent>
    </Tabs>
  )
}
