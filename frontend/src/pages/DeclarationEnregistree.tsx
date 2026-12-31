import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listerPostesCorrespondants } from '../api/declarations'
import { messageGeneral } from '../api/http'
import BadgeStatut from '../components/BadgeStatut'
import BadgeTypePoste from '../components/BadgeTypePoste'
import { Chargement, ErreurChargement } from '../components/Chargement'
import DemandePosition from '../components/DemandePosition'
import FlecheDroite from '../components/FlecheDroite'
import { usePosition } from '../hooks/usePosition'
import { formaterKm } from '../lib/format'

type Etat = { idDeclaration?: string; aDesCorrespondances?: boolean } | null

// Écran affiché juste après l'envoi d'une déclaration : toujours « Déclaration enregistrée »,
// avec en dessous les postes qui détiennent un objet ressemblant, s'il y en a.
export default function DeclarationEnregistree() {
  const etat = useLocation().state as Etat
  const navigate = useNavigate()
  const position = usePosition()

  const idDeclaration = etat?.idDeclaration ?? ''
  const avecCorrespondances = Boolean(etat?.aDesCorrespondances && idDeclaration)
  const demandeFaite = position.etat !== 'inconnue'

  const postes = useQuery({
    queryKey: ['correspondants', idDeclaration, position.coords?.latitude, position.coords?.longitude],
    queryFn: () => listerPostesCorrespondants(idDeclaration, position.coords),
    enabled: avecCorrespondances && demandeFaite,
  })

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-soft">
        <svg
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#15803D"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h1 className="text-2xl font-extrabold">Déclaration enregistrée</h1>
      <BadgeStatut statut="EN_RECHERCHE" />

      {!avecCorrespondances && (
        <p className="text-muted">
          Nous la comparons aux objets déposés dans les postes. Vous serez prévenu si un objet
          correspond.
        </p>
      )}

      {avecCorrespondances && (
        <section className="w-full space-y-3 text-left" aria-labelledby="titre-correspondance">
          <h2 id="titre-correspondance" className="text-lg font-bold">
            Un objet ressemble à votre déclaration
          </h2>
          <p className="text-sm text-muted">
            Les détails de l'objet ne sont pas affichés : présentez-vous au poste avec vos
            justificatifs.
          </p>

          {demandeFaite && postes.isPending && <Chargement />}
          {postes.isError && (
            <ErreurChargement
              message={messageGeneral(postes.error)}
              onReessayer={() => postes.refetch()}
            />
          )}

          {postes.data?.map(({ poste, nombreObjets }) => (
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
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <BadgeTypePoste type={poste.typePoste} />
                  <span className="rounded-full bg-blue px-3 py-1 text-xs font-bold text-white">
                    {nombreObjets} {nombreObjets > 1 ? 'objets ressemblants' : 'objet ressemblant'}
                  </span>
                </div>
              </div>
              <FlecheDroite />
            </button>
          ))}
        </section>
      )}

      <Link
        to="/mes-declarations"
        className="block w-full rounded-2xl bg-blue px-4 py-3 font-bold text-white"
      >
        Voir mes déclarations
      </Link>
      <Link
        to="/"
        className="block w-full rounded-2xl border-2 border-line bg-card px-4 py-3 font-bold"
      >
        Retour à l'accueil
      </Link>

      {avecCorrespondances && <DemandePosition />}
    </div>
  )
}
