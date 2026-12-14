/** OpenStreetMap's public tiles: fine for development, not allowed for production use. */
export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/** Roughly the middle of Serbia; a sensible first view before any data arrives. */
export const DEFAULT_CENTER: [number, number] = [44.0, 20.9]
export const DEFAULT_ZOOM = 7

export type TileConfig = { url: string; attribution: string }

/**
 * Tile source from `VITE_MAP_TILE_URL` / `VITE_MAP_ATTRIBUTION`, falling back to
 * OpenStreetMap. A custom URL without an attribution gets none of OSM's: the
 * provider's own notice belongs in `VITE_MAP_ATTRIBUTION`.
 */
export function tileConfig(env: {
  VITE_MAP_TILE_URL?: string
  VITE_MAP_ATTRIBUTION?: string
}): TileConfig {
  const url = env.VITE_MAP_TILE_URL?.trim()
  const attribution = env.VITE_MAP_ATTRIBUTION?.trim()
  if (!url) {
    return { url: OSM_TILE_URL, attribution: attribution || OSM_ATTRIBUTION }
  }
  return { url, attribution: attribution ?? '' }
}
