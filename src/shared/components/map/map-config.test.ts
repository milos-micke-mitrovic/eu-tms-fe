import { describe, expect, it } from 'vitest'
import { OSM_ATTRIBUTION, OSM_TILE_URL, tileConfig } from './map-config'

describe('tileConfig', () => {
  it('falls back to OpenStreetMap when no tile URL is set', () => {
    expect(tileConfig({})).toEqual({
      url: OSM_TILE_URL,
      attribution: OSM_ATTRIBUTION,
    })
    expect(tileConfig({ VITE_MAP_TILE_URL: '  ' }).url).toBe(OSM_TILE_URL)
  })

  it('uses the configured provider and its attribution', () => {
    expect(
      tileConfig({
        VITE_MAP_TILE_URL: 'https://tiles.example/{z}/{x}/{y}.png?key=k',
        VITE_MAP_ATTRIBUTION: '&copy; Example',
      })
    ).toEqual({
      url: 'https://tiles.example/{z}/{x}/{y}.png?key=k',
      attribution: '&copy; Example',
    })
  })

  it('does not credit OpenStreetMap for another provider', () => {
    expect(
      tileConfig({ VITE_MAP_TILE_URL: 'https://tiles.example/{z}/{x}/{y}.png' })
        .attribution
    ).toBe('')
  })
})
