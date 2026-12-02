import {
  format,
  formatDistanceToNow,
  isValid,
  parseISO,
  type Locale,
} from 'date-fns'
import { enUS, srLatn } from 'date-fns/locale'
import i18n from '@/i18n'

// The UI is Serbian Latin, so never use date-fns `sr` (Cyrillic).
function currentLocale(): Locale {
  return i18n.language?.startsWith('en') ? enUS : srLatn
}

export function formatDate(
  date: Date | string,
  formatStr = 'dd.MM.yyyy'
): string {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date

  if (!isValid(parsedDate)) {
    return '—'
  }

  return format(parsedDate, formatStr, { locale: currentLocale() })
}

export function formatDateTime(date: Date | string): string {
  return formatDate(date, 'dd.MM.yyyy HH:mm')
}

export function formatRelative(date: Date | string): string {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date

  if (!isValid(parsedDate)) {
    return '—'
  }

  return formatDistanceToNow(parsedDate, {
    addSuffix: true,
    locale: currentLocale(),
  })
}
