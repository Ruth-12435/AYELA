import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { divIcon } from 'leaflet'

const epingle = divIcon({
  className: '',
  html: '<svg width="36" height="44" viewBox="0 0 34 42" aria-hidden="true" style="filter:drop-shadow(0 3px 3px rgba(15,23,42,.35))"><path d="M17 40S3 27 3 16a14 14 0 0 1 28 0c0 11-14 24-14 24z" fill="#C2410C" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16" r="5.5" fill="#fff"/></svg>',
  iconSize: [36, 44],
  iconAnchor: [18, 42],
})

function Clic({ onChoisir }: { onChoisir: (latitude: number, longitude: number) => void }) {
  useMapEvents({ click: (e) => onChoisir(e.latlng.lat, e.latlng.lng) })
  return null
}

// Garde le point visible quand les champs de coordonnées sont modifiés à la main
function Suivre({ point }: { point: [number, number] | null }) {
  const carte = useMap()
  const lat = point?.[0]
  const lng = point?.[1]
  useEffect(() => {
    if (lat === undefined || lng === undefined) return
    if (!carte.getBounds().contains([lat, lng])) carte.panTo([lat, lng])
  }, [carte, lat, lng])
  return null
}

type Props = {
  latitude: string
  longitude: string
  onChoisir: (latitude: number, longitude: number) => void
}

// Carte pour choisir la position d'un poste en cliquant dessus
export default function ChoixPosition({ latitude, longitude, onChoisir }: Props) {
  const lat = Number(latitude.replace(',', '.'))
  const lng = Number(longitude.replace(',', '.'))
  const valide = latitude.trim() !== '' && longitude.trim() !== '' && Number.isFinite(lat) && Number.isFinite(lng)
  const point: [number, number] | null = valide ? [lat, lng] : null

  return (
    <MapContainer
      center={point ?? [5.345, -4.02]}
      zoom={point ? 15 : 11}
      className="h-72 w-full rounded-xl border border-line"
      aria-label="Carte pour choisir la position du poste"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <Clic onChoisir={onChoisir} />
      <Suivre point={point} />
      {point && <Marker position={point} icon={epingle} />}
    </MapContainer>
  )
}
