import { useTranslation } from 'react-i18next'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { BodySmall } from '@/shared/ui/typography'
import { Skeleton } from '@/shared/ui/skeleton'
import { ExpandableChartCard } from '@/shared/components'
import { formatCurrency } from '@/shared/utils'
import { EXPENSE_CATEGORY_COLORS } from '@/features/spedition/constants'
import type { DashboardData } from '../api/use-dashboard'

/** Same colours as the expense charts on the routes pages. */
function categoryColor(category: string): string {
  return (
    EXPENSE_CATEGORY_COLORS[category as keyof typeof EXPENSE_CATEGORY_COLORS] ??
    EXPENSE_CATEGORY_COLORS.OTHER
  )
}

type ExpensePieChartProps = {
  data: DashboardData['expensesByCategory'] | undefined
}

type ChartEntry = {
  name: string
  value: number
  category: string
}

function PieChartContent({
  chartData,
  height,
  outerRadius,
}: {
  chartData: ChartEntry[]
  height: number
  outerRadius: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius={outerRadius}
          dataKey="value"
          nameKey="name"
          label={false}
        >
          {chartData.map((entry) => (
            <Cell key={entry.category} fill={categoryColor(entry.category)} />
          ))}
        </Pie>
        <Tooltip
          cursor={false}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const item = payload[0]
            return (
              <div className="bg-popover rounded-md border px-3 py-2 text-sm shadow-md">
                <p className="text-muted-foreground text-xs">{item.name}</p>
                <p className="font-medium">
                  {formatCurrency(Number(item.value), 'RSD')}
                </p>
              </div>
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

function Legend({ chartData }: { chartData: ChartEntry[] }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
      {chartData.map((entry) => (
        <div key={entry.category} className="flex items-center gap-2 text-xs">
          <span
            className="size-2.5 shrink-0 rounded-sm"
            style={{
              backgroundColor: categoryColor(entry.category),
            }}
          />
          <span className="text-muted-foreground truncate">{entry.name}</span>
          <span className="ml-auto shrink-0 font-medium">
            {formatCurrency(entry.value, 'RSD')}
          </span>
        </div>
      ))}
    </div>
  )
}

export function ExpensePieChart({ data }: ExpensePieChartProps) {
  const { t } = useTranslation(['dashboard', 'spedition'])

  if (!data) {
    return (
      <div className="rounded-lg border p-4">
        <BodySmall className="mb-3 font-medium">
          {t('dashboard:expensesByCategory')}
        </BodySmall>
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const chartData = data.map((item) => ({
    name: t(`spedition:expenses.categories.${item.category}`),
    value: item.totalAmountRsd,
    category: item.category,
  }))

  return (
    <ExpandableChartCard
      title={t('dashboard:expensesByCategory')}
      expandedContent={
        chartData.length > 0 ? (
          <>
            <PieChartContent
              chartData={chartData}
              height={600}
              outerRadius={250}
            />
            <Legend chartData={chartData} />
          </>
        ) : undefined
      }
    >
      {chartData.length === 0 ? (
        <div className="flex h-64 items-center justify-center">
          <BodySmall className="text-muted-foreground">
            {t('common:table.noData')}
          </BodySmall>
        </div>
      ) : (
        <>
          <PieChartContent
            chartData={chartData}
            height={220}
            outerRadius={90}
          />
          <Legend chartData={chartData} />
        </>
      )}
    </ExpandableChartCard>
  )
}
