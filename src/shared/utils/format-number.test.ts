import { describe, it, expect } from 'vitest'
import { formatNumber, formatDecimal, formatPercent } from './format-number'

describe('formatNumber', () => {
  it('uses Serbian separators', () => {
    expect(formatNumber(12345.6)).toBe('12.345,6')
  })
  it('accepts numeric strings and options', () => {
    expect(formatNumber('1234.5', { minimumFractionDigits: 2 })).toBe(
      '1.234,50'
    )
  })
  it('returns — for missing values', () => {
    expect(formatNumber(null)).toBe('—')
    expect(formatNumber('abc')).toBe('—')
  })
})

describe('formatDecimal / formatPercent', () => {
  it('fixes decimals', () => {
    expect(formatDecimal(12.345, 1)).toBe('12,3')
  })
  it('appends percent', () => {
    expect(formatPercent(45.678)).toBe('45,7%')
    expect(formatPercent(undefined)).toBe('—')
  })
})
