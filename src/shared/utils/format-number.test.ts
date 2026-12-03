import { describe, it, expect } from 'vitest'
import {
  formatNumber,
  formatDecimal,
  formatPercent,
  formatAxisNumber,
} from './format-number'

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

describe('formatAxisNumber', () => {
  it('keeps neighbouring ticks distinct and uses the Serbian decimal comma', () => {
    expect(formatAxisNumber(550)).toBe('550')
    expect(formatAxisNumber(1612.5)).toBe('1,6k')
    expect(formatAxisNumber(2150)).toBe('2,2k')
    expect(formatAxisNumber(2000)).toBe('2k')
    expect(formatAxisNumber(240000)).toBe('240k')
    expect(formatAxisNumber(1_250_000)).toBe('1,3M')
    expect(formatAxisNumber(-78341)).toBe('-78,3k')
    expect(formatAxisNumber(0)).toBe('0')
  })
})
