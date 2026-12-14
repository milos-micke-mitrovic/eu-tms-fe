import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import type { ReactNode } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import type { LatLngBoundsExpression, LatLngExpression } from 'leaflet'
import { cn } from '@/shared/utils/cn'
import { DEFAULT_CENTER, DEFAULT_ZOOM, tileConfig } from './map-config'

// Leaflet finds its default marker images by guessing a path from its CSS,
// which fails once Vite hashes the files. Point it at the bundled images.
L.Icon.Default.imagePath = ''
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

const tiles = tileConfig(import.meta.env)

type MapViewProps = {
  /** Accessible name for the map region, e.g. "Mapa vozila". */
  label: string
  center?: LatLngExpression
  zoom?: number
  /** Fits the view to these bounds instead of `center`/`zoom`. */
  bounds?: LatLngBoundsExpression
  className?: string
  /** Markers, lines and other react-leaflet layers. */
  children?: ReactNode
}

/**
 * A Leaflet map with the configured tile provider (`VITE_MAP_TILE_URL`).
 *
 * Import it from this file, not from the `@/shared/components` barrel: it pulls
 * in Leaflet and its CSS, which only the pages showing a map should load.
 *
 * `isolate` keeps Leaflet's own z-indexes (up to 1000) inside the map, so
 * drawers, dialogs and popovers still open above it.
 */
export function MapView({
  label,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  bounds,
  className,
  children,
}: MapViewProps) {
  return (
    <section
      aria-label={label}
      className={cn(
        'isolate h-full min-h-64 overflow-hidden rounded-md border',
        className
      )}
    >
      <MapContainer
        center={bounds ? undefined : center}
        zoom={bounds ? undefined : zoom}
        bounds={bounds}
        scrollWheelZoom
        className="size-full"
      >
        <TileLayer url={tiles.url} attribution={tiles.attribution} />
        {children}
      </MapContainer>
    </section>
  )
}
