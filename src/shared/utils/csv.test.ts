import { describe, expect, it } from 'vitest'
import { csvField, csvFilename, toCsv } from './csv'

describe('csvField', () => {
  it.each([
    ['plain', 'plain'],
    ['1.234,56 €', '1.234,56 €'],
    ['a;b', '"a;b"'],
    ['say "hi"', '"say ""hi"""'],
    ['two\nlines', '"two\nlines"'],
    ['=HYPERLINK("x")', `"'=HYPERLINK(""x"")"`],
    ['+381 11 123', "'+381 11 123"],
    ['@sum', "'@sum"],
    ['-12,50', '-12,50'],
    ['-cmd', "'-cmd"],
  ])('%s → %s', (input, expected) => {
    expect(csvField(input)).toBe(expected)
  })
})

describe('toCsv', () => {
  it('starts with a BOM and uses ; and CRLF', () => {
    expect(
      toCsv([
        ['Naziv', 'Iznos'],
        ['Šabac', '10'],
      ])
    ).toBe('﻿Naziv;Iznos\r\nŠabac;10\r\n')
  })
})

describe('csvFilename', () => {
  it('slugs the name and adds the date', () => {
    expect(csvFilename('Vozila i oprema', new Date(2026, 11, 5))).toBe(
      'vozila-i-oprema-2026-12-05.csv'
    )
    expect(csvFilename('Čekovi', new Date(2026, 0, 9))).toBe(
      'čekovi-2026-01-09.csv'
    )
    expect(csvFilename('', new Date(2026, 0, 9))).toBe('export-2026-01-09.csv')
  })
})
