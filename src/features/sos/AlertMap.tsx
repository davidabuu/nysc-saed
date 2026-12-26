import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { PathPoint } from './alertsApi'

const RED = '#b3202d'

/** The red dot is the newest place. The line is where the phone moved. */
export function AlertMap({ path }: { path: PathPoint[] }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const drawingRef = useRef<L.LayerGroup | null>(null)
  // Keep the officer's zoom after the first draw.
  const hasDrawnRef = useRef(false)

  useEffect(() => {
    if (!boxRef.current) return
    const map = L.map(boxRef.current, {
      scrollWheelZoom: false,
      attributionControl: true,
    })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)

    mapRef.current = map
    drawingRef.current = L.layerGroup().addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
      drawingRef.current = null
      hasDrawnRef.current = false
    }
  }, [])

  const newest = path[0]
  // Draw again only when a new place arrives.
  const newestAt = newest?.at

  useEffect(() => {
    const map = mapRef.current
    const drawing = drawingRef.current
    if (!map || !drawing || !newest) return

    const place: L.LatLngTuple = [newest.latitude, newest.longitude]
    drawing.clearLayers()

    // Path first, then the accuracy ring, then the marker on top — so the
    // red dot is always the topmost element.
    L.polyline(
      path.map((point): L.LatLngTuple => [point.latitude, point.longitude]),
      { color: RED, weight: 4, opacity: 0.6, lineJoin: 'round', lineCap: 'round' },
    ).addTo(drawing)

    if (newest.accuracyMeters) {
      L.circle(place, {
        radius: newest.accuracyMeters,
        color: RED,
        weight: 1,
        fillColor: RED,
        fillOpacity: 0.1,
      }).addTo(drawing)
    }

    L.circleMarker(place, {
      radius: 10,
      color: '#fff',
      weight: 3,
      fillColor: RED,
      fillOpacity: 1,
    }).addTo(drawing)

    // First draw: zoom in to the alert. Later draws: keep the officer's zoom.
    if (!hasDrawnRef.current) {
      map.setView(place, 16)
      hasDrawnRef.current = true
    } else {
      map.setView(place, map.getZoom(), { animate: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newestAt])

  return (
    <div className="isolate overflow-hidden rounded-xl border border-ink/10 bg-canvas shadow-sm shadow-ink/5">
      <div className="relative h-72 w-full sm:h-96">
        <div ref={boxRef} className="absolute inset-0" />
        {path.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-canvas px-4 text-center">
            <p className="text-sm font-medium text-ink/60">
              No location has arrived yet.
            </p>
            <p className="text-xs text-ink/45">
              The map will fill in once the corps member's phone sends its first
              position.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}