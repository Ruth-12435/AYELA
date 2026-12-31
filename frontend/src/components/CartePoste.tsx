import { useEffect, useMemo } from 'react'
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  ZoomControl,
  useMap,
} from 'react-leaflet'
import { divIcon } from 'leaflet'
import type { LatLngTuple } from 'leaflet'
import type { Coordonnees } from '../api/types'

// Épingle orange qui marque le poste
const epingle = divIcon({
  className: '',
  html: '<svg width="44" height="54" viewBox="0 0 34 42" aria-hidden="true" style="filter:drop-shadow(0 3px 3px rgba(15,23,42,.35))"><path d="M17 40S3 27 3 16a14 14 0 0 1 28 0c0 11-14 24-14 24z" fill="#C2410C" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16" r="5.5" fill="#fff"/></svg>',
  iconSize: [44, 54],
  iconAnchor: [22, 52],
})

// Recentre la carte pour montrer tous les points
function Ajuster({ points }: { points: LatLngTuple[] }) {
  const carte = useMap()
  useEffect(() => {
    if (points.length === 1) carte.setView(points[0], 15)
    else carte.fitBounds(points, { padding: [32, 32] })
  }, [carte, points])
  return null
}

type Props = {
  poste: Coordonnees
  nomPoste: string
  utilisateur?: Coordonnees | null
  trace?: [number, number][]
}

// Carte OpenStreetMap : le poste, la position du citoyen et, si elle est connue, la route
export default function CartePoste({ poste, nomPoste, utilisateur, trace }: Props) {
  const { latitude: posteLat, longitude: posteLng } = poste
  const utilisateurLat = utilisateur?.latitude
  const utilisateurLng = utilisateur?.longitude

  const points = useMemo<LatLngTuple[]>(() => {
    const liste: LatLngTuple[] = [[posteLat, posteLng]]
    if (utilisateurLat !== undefined && utilisateurLng !== undefined) {
      liste.push([utilisateurLat, utilisateurLng])
    }
    return liste
  }, [posteLat, posteLng, utilisateurLat, utilisateurLng])

  return (
    <MapContainer
      center={[posteLat, posteLng]}
      zoom={15}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-[50vh] min-h-72 w-full rounded-2xl border border-line shadow-sm"
      aria-label={`Carte : ${nomPoste}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
      {trace && trace.length > 1 && (
        <>
          {/* Contour blanc sous le trait orange pour qu'il reste lisible sur tous les fonds */}
          <Polyline
            positions={trace}
            pathOptions={{ color: '#ffffff', weight: 11, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }}
          />
          <Polyline
            positions={trace}
            pathOptions={{ color: '#C2410C', weight: 6, lineCap: 'round', lineJoin: 'round' }}
          />
        </>
      )}
      {utilisateurLat !== undefined && utilisateurLng !== undefined && (
        <>
          <CircleMarker
            center={[utilisateurLat, utilisateurLng]}
            radius={20}
            pathOptions={{ stroke: false, fillColor: '#1D4ED8', fillOpacity: 0.2 }}
          />
          <CircleMarker
            center={[utilisateurLat, utilisateurLng]}
            radius={9}
            pathOptions={{ color: '#fff', weight: 3, fillColor: '#1D4ED8', fillOpacity: 1 }}
          />
        </>
      )}
      <Marker position={[posteLat, posteLng]} icon={epingle} />
      <Ajuster points={points} />
    </MapContainer>
  )
}
