/** Locale for all number/currency formatting (Serbian Latin; same digits/separators as sr-RS). */
export const NUMBER_LOCALE = 'sr-Latn-RS'

const formatters = new Map<string, Intl.NumberFormat>()

function getFormatter(
  options: Intl.NumberFormatOptions = {}
): Intl.NumberFormat {
  const key = JSON.stringify(options)
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(NUMBER_LOCALE, options)
    formatters.set(key, formatter)
  }
  return formatter
}

/** Formats a number with Serbian separators (`12.345,6`). Returns `—` for non-numbers. */
export function formatNumber(
  value: number | string | null | undefined,
  options?: Intl.NumberFormatOptions
): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num == null || Number.isNaN(num)) return '—'
  return getFormatter(options).format(num)
}

/** Fixed-decimal number with Serbian separators, e.g. `formatDecimal(12.345, 1)` → `12,3`. */
export function formatDecimal(
  value: number | string | null | undefined,
  digits: number
): string {
  return formatNumber(value, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

/** Percentage from a 0–100 value, e.g. `formatPercent(12.34)` → `12,3%`. */
export function formatPercent(
  value: number | string | null | undefined,
  digits = 1
): string {
  const formatted = formatDecimal(value, digits)
  return formatted === '—' ? formatted : `${formatted}%`
}
