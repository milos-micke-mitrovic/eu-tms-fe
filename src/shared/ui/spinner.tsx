import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils'

type SpinnerProps = {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'size-4 border',
  md: 'size-6 border-2',
  lg: 'size-8 border-2',
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const { t } = useTranslation('common')
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-current border-t-transparent',
        sizeClasses[size],
        className
      )}
      role="status"
      aria-label={t('app.loading')}
    />
  )
}
