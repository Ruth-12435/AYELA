import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listerPostes } from '../api/postes'
import { MODE_DEMO } from '../api/config'
import { messageGeneral } from '../api/http'
import BadgeTypePoste from '../components/BadgeTypePoste'
import { Chargement, ErreurChargement } from '../components/Chargement'
import FlecheDroite from '../components/FlecheDroite'
import DemandePosition from '../components/DemandePosition'
import { oublierPosition, usePosition } from '../hooks/usePosition'
import { useValeurDifferee } from '../hooks/useValeurDifferee'
import { formaterKm } from '../lib/format'

// Écran « Trouver un poste pour déposer un objet » (ouvert à tous, sans compte)
export default function Postes() {
  const position = usePosition()
  const navigate = useNavigate()
  const [recherche, setRecherche] = useState('')
  const q = useValeurDifferee(recherche.trim(), 300)

  const demandeFaite = position.etat !== 'inconnue'
  const resultat = useQuery({
    queryKey: ['postes', position.coords?.latitude, position.coords?.longitude, q],
    queryFn: () => listerPostes({ position: position.coords, q }),
    enabled: demandeFaite,
  })

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <div>
        <label htmlFor="recherche" className="sr-only">
          Rechercher un poste
        </label>
        <input
          id="recherche"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher un poste ou une commune"
          className="min-h-12 w-full rounded-2xl border border-[#94A3B8] bg-card px-4 text-ink placeholder:text-muted"
        />
      </div>

      {position.etat === 'refusee' && (
        <div className="rounded-xl bg-yellow p-3 text-sm font-medium text-slate-900">
          Position non disponible : voici tous les postes, classés par commune.{' '}
          <button type="button" onClick={oublierPosition} className="font-bold underline">
            Réessayer
          </button>
        </div>
      )}

      {position.etat === 'accordee' && !q && (
        <p className="font-semibold">Les 5 postes les plus proches de vous :</p>
      )}

      {demandeFaite && resultat.isPending && <Chargement />}
      {resultat.isError && (
        <ErreurChargement
          message={messageGeneral(resultat.error)}
          onReessayer={() => resultat.refetch()}
        />
      )}

      {resultat.data?.map((poste) => (
        <button
          key={poste.idPoste}
          type="button"
          onClick={() => navigate(`/postes/${poste.idPoste}`)}
          className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-line bg-card p-3 text-left"
        >
          <div className="min-w-0 flex-1">
            <div className="font-bold">{poste.nomPoste}</div>
            <div className="text-sm text-muted">
              {poste.distanceKm != null && `À ${formaterKm(poste.distanceKm)} · `}
              {poste.commune}
            </div>
          </div>
          <BadgeTypePoste type={poste.typePoste} />
          <FlecheDroite />
        </button>
      ))}

      {resultat.data?.length === 0 && (
        <p className="py-4 text-center text-muted">Aucun poste ne correspond à votre recherche.</p>
      )}

      {MODE_DEMO && <p className="text-center text-xs text-muted">Postes donnés à titre d'exemple.</p>}

      <DemandePosition />
    </div>
  )
}
