import { describe, expect, it } from 'vitest'
import { normalize, pageMatches } from './global-search-dialog'

describe('normalize', () => {
  it('ignores case and Serbian diacritics', () => {
    expect(normalize('Šifarnici')).toBe('sifarnici')
    expect(normalize('Vozači ĆEVAP Žiro')).toBe('vozaci cevap ziro')
    expect(normalize('Đorđević')).toBe('djordjevic')
  })
})

describe('pageMatches', () => {
  it('matches the start of any word of the page name', () => {
    expect(pageMatches('Vozila', 'voz')).toBe(true)
    expect(pageMatches('Vozači', 'VOZA')).toBe(true)
    expect(pageMatches('Kursna lista', 'list')).toBe(true)
    expect(pageMatches('Šifarnici', 'sif')).toBe(true)
  })

  it('does not match mid-word', () => {
    expect(pageMatches('Dozvole', 'vo')).toBe(false)
    expect(pageMatches('Gorivo', 'vo')).toBe(false)
  })

  it('an empty query matches everything', () => {
    expect(pageMatches('Vozila', '  ')).toBe(true)
  })
})
