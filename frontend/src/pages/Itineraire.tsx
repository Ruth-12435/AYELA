import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { lireItineraire, lirePoste } from '../api/postes'
import { messageGeneral } from '../api/http'
import CartePoste from '../components/CartePoste'
import { Chargement, ErreurChargement } from '../components/Chargement'
import { demanderPosition, usePosition } from '../hooks/usePosition'
import { formaterKm, libelleTypePoste } from '../lib/format'

// Écran « Itinéraire » : carte du poste choisi, distance et durée si la position est connue
export default function Itineraire() {
  const { idPoste = '' } = useParams()
  const position = usePosition()

  const poste = useQuery({
    queryKey: ['poste', idPoste],
    queryFn: () => lirePoste(idPoste),
  })

  const coords = position.coords
  const itineraire = useQuery({
    queryKey: ['itineraire', idPoste, coords?.latitude, coords?.longitude],
    queryFn: () => lireItineraire(idPoste, coords!),
    enabled: coords !== null,
  })

  if (poste.isPending) return <Chargement />
  if (poste.isError) {
    return (
      <div className="mx-auto max-w-md p-4">
        <ErreurChargement
          message={messageGeneral(poste.error)}
          onReessayer={() => poste.refetch()}
        />
      </div>
    )
  }

  const { nomPoste, typePoste, commune } = poste.data

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <CartePoste
        poste={poste.data.position}
        nomPoste={nomPoste}
        utilisateur={coords}
        trace={itineraire.data?.trace}
      />

      <div className="space-y-2 rounded-2xl border border-line bg-card p-4">
        <div className="text-lg font-bold">{nomPoste}</div>
        <div className="text-sm text-muted">
          {libelleTypePoste(typePoste)} · {commune}
        </div>

        {coords === null && (
          <>
            <p className="font-medium text-link">
              Autorisez la position pour voir la distance et l'itinéraire.
            </p>
            <button
              type="button"
              onClick={demanderPosition}
              className="rounded-lg bg-blue px-4 py-2 font-semibold text-white"
            >
              Utiliser ma position
            </button>
          </>
        )}
        {coords !== null && itineraire.isPending && <Chargement texte="Calcul de l'itinéraire…" />}
        {itineraire.isError && (
          <p role="alert" className="text-redt">
            L'itinéraire n'a pas pu être calculé. {messageGeneral(itineraire.error)}
          </p>
        )}
        {itineraire.data && (
          <p className="font-semibold text-link">
            {formaterKm(itineraire.data.distanceKm)} · {itineraire.data.dureeMinutes} min en voiture
          </p>
        )}
      </div>

      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${poste.data.position.latitude},${poste.data.position.longitude}&travelmode=driving`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-blue px-4 py-3 font-bold text-white"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 11l18-8-8 18-2-8-8-2z" />
        </svg>
        Ouvrir dans Google Maps
      </a>

      <Link
        to="/postes"
        className="block w-full rounded-2xl border-2 border-line bg-card px-4 py-3 text-center font-bold"
      >
        Retour à la liste
      </Link>
    </div>
  )
}
