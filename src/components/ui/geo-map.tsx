import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { MapContainer, Marker, TileLayer, Tooltip } from "react-leaflet"

const DARK_TILE = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
const DARK_ATTR =
  '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'

export interface GeoMarker {
  id: number
  lat: number
  lng: number
  color: string
  label: string
  sublabel?: string
  pulsing?: boolean
  selected?: boolean
  onClick?: () => void
}

interface GeoMapProps {
  center: [number, number]
  zoom: number
  markers?: GeoMarker[]
  interactive?: boolean
  className?: string
}

function buildIcon(color: string, pulsing: boolean, selected: boolean) {
  const outer = selected ? 38 : 28
  const inner = selected ? 18 : 13
  const border = selected ? "3px solid rgba(255,255,255,0.75)" : "2px solid rgba(255,255,255,0.45)"
  const glow = selected ? `0 0 18px ${color}cc, 0 2px 8px rgba(0,0,0,0.7)` : `0 0 10px ${color}aa, 0 2px 5px rgba(0,0,0,0.6)`
  const speed = pulsing ? "0.9s" : "2.4s"

  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:${outer}px;height:${outer}px;display:flex;align-items:center;justify-content:center;cursor:pointer">
      <div style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:.28;animation:em-pulse ${speed} ease-out infinite"></div>
      <div style="position:absolute;inset:-4px;border-radius:50%;background:${color};opacity:.12;animation:em-pulse ${speed} .45s ease-out infinite"></div>
      <div style="width:${inner}px;height:${inner}px;border-radius:50%;background:${color};border:${border};box-shadow:${glow};position:relative;z-index:1"></div>
    </div>`,
    iconSize: [outer, outer],
    iconAnchor: [outer / 2, outer / 2],
    tooltipAnchor: [0, -(outer / 2) - 6],
  })
}

export default function GeoMap({
  center,
  zoom,
  markers = [],
  interactive = true,
  className = "",
}: GeoMapProps) {
  return (
    <div className={`w-full h-full ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        touchZoom={interactive}
        doubleClickZoom={interactive}
        boxZoom={interactive}
        keyboard={interactive}
        zoomControl={interactive}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer url={DARK_TILE} attribution={DARK_ATTR} maxZoom={19} subdomains="abcd" />
        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.lat, m.lng]}
            icon={buildIcon(m.color, m.pulsing ?? false, m.selected ?? false)}
            zIndexOffset={m.selected ? 1000 : m.pulsing ? 500 : 0}
            eventHandlers={m.onClick ? { click: m.onClick } : undefined}
          >
            <Tooltip direction="top" className="em-tooltip">
              <p style={{ fontWeight: 700, fontSize: "11px", margin: 0, whiteSpace: "nowrap" }}>{m.label}</p>
              {m.sublabel && (
                <p style={{ fontSize: "10px", margin: "2px 0 0", opacity: 0.65, whiteSpace: "nowrap" }}>{m.sublabel}</p>
              )}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
