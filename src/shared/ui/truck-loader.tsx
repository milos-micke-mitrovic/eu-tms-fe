import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils'

type TruckLoaderProps = {
  className?: string
  /** Show "Učitavanje..." under the truck. */
  showLabel?: boolean
}

/**
 * Page-level loading indicator: a small truck driving along a road (wheels
 * spin, body bobs, lane markings scroll). Pure SVG + CSS (`.truck-loader` in
 * globals.css); still when the user prefers reduced motion. Use skeletons for
 * content and `Spinner` inside buttons; this is for whole-page waits.
 *
 * The same markup is inlined in index.html as the boot screen; keep the two
 * in sync.
 */
export function TruckLoader({ className, showLabel = true }: TruckLoaderProps) {
  const { t } = useTranslation('common')
  return (
    <div
      role="status"
      aria-label={t('app.loading')}
      className={cn('truck-loader text-primary', className)}
    >
      <svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">
        <g className="truck-loader__body">
          {/* trailer */}
          <rect
            x="6"
            y="12"
            width="66"
            height="30"
            rx="3"
            fill="currentColor"
          />
          {/* cab */}
          <path d="M76 20h18l12 12v10H76z" fill="currentColor" opacity="0.85" />
          <path
            d="M80 24h12l7 8H80z"
            className="fill-background"
            opacity="0.9"
          />
        </g>
        {[22, 40, 92].map((cx) => (
          <g key={cx} className="truck-loader__wheel">
            <circle
              cx={cx}
              cy="46"
              r="6"
              className="fill-neutral-700 dark:fill-neutral-400"
            />
            <circle cx={cx} cy="46" r="2.2" className="fill-background" />
            <rect
              x={cx - 0.75}
              y="40.5"
              width="1.5"
              height="3"
              className="fill-background"
            />
          </g>
        ))}
        <g className="truck-loader__road">
          {[0, 24, 48, 72, 96, 120, 144].map((x) => (
            <rect
              key={x}
              x={x}
              y="58"
              width="12"
              height="2"
              rx="1"
              className="fill-muted-foreground"
              opacity="0.5"
            />
          ))}
        </g>
      </svg>
      {showLabel && (
        <span className="text-muted-foreground text-sm">
          {t('app.loading')}
        </span>
      )}
    </div>
  )
}
