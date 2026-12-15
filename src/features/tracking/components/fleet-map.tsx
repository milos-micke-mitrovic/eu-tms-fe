import './tracking-map.css'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import L from 'leaflet'
import { Marker, Polyline, Popup, useMap } from 'react-leaflet'
import { MapView } from '@/shared/components/map/map-view'
import { markerStatus } from '../utils/driving'
import type { PositionPoint, TrackedVehicle } from '../types'
import { VehiclePopup } from './vehicle-popup'

type FleetMapProps = {
  vehicles: TrackedVehicle[]
  selectedId: string | null
  onSelect: (id: string) => void
  /** Route history of the selected truck, drawn as a line. */
  history: PositionPoint[]
}

type Located = TrackedVehicle & { latitude: number; longitude: number }

function hasPosition(v: TrackedVehicle): v is Located {
  return v.latitude != null && v.longitude != null
}

function markerIcon(v: TrackedVehicle, selected: boolean) {
  const status = markerStatus(v)
  // The heading only means something while the truck moves.
  const arrow =
    status === 'driving' && v.heading != null
      ? `<span class="tracking-marker__arrow" style="--heading:${v.heading}deg"></span>`
      : ''
  return L.divIcon({
    className: 'tracking-marker-icon',
    html: `<span class="tracking-marker" data-status="${status}" data-selected="${selected}">${arrow}</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  })
}

/** Fits all trucks into view once, then follows the selected one. */
function ViewController({
  vehicles,
  selected,
}: {
  vehicles: Located[]
  selected: Located | undefined
}) {
  const map = useMap()
  const fitted = useRef(false)

  useEffect(() => {
    if (fitted.current || vehicles.length === 0) return
    fitted.current = true
    if (vehicles.length === 1) {
      map.setView([vehicles[0].latitude, vehicles[0].longitude], 10)
    } else {
      map.fitBounds(
        L.latLngBounds(vehicles.map((v) => [v.latitude, v.longitude])),
        { padding: [40, 40], maxZoom: 10 }
      )
    }
  }, [map, vehicles])

  const selectedId = selected?.id
  useEffect(() => {
    if (!selected) return
    map.panTo([selected.latitude, selected.longitude])
    // Pan only when the selection changes, not on every poll.
  }, [map, selectedId])

  return null
}

export function FleetMap({
  vehicles,
  selectedId,
  onSelect,
  history,
}: FleetMapProps) {
  const { t } = useTranslation('tracking')
  const located = useMemo(() => vehicles.filter(hasPosition), [vehicles])
  const selected = located.find((v) => v.id === selectedId)
  const line = useMemo(
    () => history.map((p) => [p.latitude, p.longitude] as [number, number]),
    [history]
  )

  return (
    <MapView label={t('map.label')} className="h-[60vh] min-h-96">
      <ViewController vehicles={located} selected={selected} />
      {line.length > 1 && (
        <Polyline
          positions={line}
          pathOptions={{ className: 'tracking-history', weight: 4 }}
        />
      )}
      {located.map((v) => (
        <Marker
          key={v.id}
          position={[v.latitude, v.longitude]}
          icon={markerIcon(v, v.id === selectedId)}
          title={v.plate}
          alt={v.plate}
          eventHandlers={{ click: () => onSelect(v.id) }}
        >
          <Popup>
            <VehiclePopup vehicle={v} />
          </Popup>
        </Marker>
      ))}
    </MapView>
  )
}
