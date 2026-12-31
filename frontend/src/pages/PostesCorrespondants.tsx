import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listerDeclarations, listerPostesCorrespondants } from '../api/declarations'
import { messageGeneral } from '../api/http'
import BadgeTypePoste from '../components/BadgeTypePoste'
import { Chargement, ErreurChargement } from '../components/Chargement'
import DemandePosition from '../components/DemandePosition'
import FlecheDroite from '../components/FlecheDroite'
import { usePosition } from '../hooks/usePosition'
import { formaterKm } from '../lib/format'

// Écran « Postes correspondants » : les postes qui détiennent un objet qui ressemble
// à la déclaration. Aucun détail de l'objet n'est montré (vérification au poste).
export default function PostesCorrespondants() {
  const { idDeclaration = '' } = useParams()
  const navigate = useNavigate()

  const position = usePosition()
  const demandeFaite = position.etat !== 'inconnue'

  const postes = useQuery({
    queryKey: ['correspondants', idDeclaration, position.coords?.latitude, position.coords?.longitude],
    queryFn: () => listerPostesCorrespondants(idDeclaration, position.coords),
    enabled: demandeFaite,
  })
  // Sert seulement à rappeler le nom de la déclaration (déjà chargée sur l'écran précédent)
  const declarations = useQuery({ queryKey: ['declarations'], queryFn: listerDeclarations })
  const declaration = declarations.data?.find((d) => d.idDeclaration === idDeclaration)

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      {demandeFaite && postes.isPending && <Chargement />}
      {postes.isError && (
        <ErreurChargement message={messageGeneral(postes.error)} onReessayer={() => postes.refetch()} />
      )}

      {postes.data && postes.data.length > 0 && (
        <div className="rounded-xl bg-soft p-3 text-sm">
          Un objet ressemble à votre déclaration
          {declaration ? ` « ${declaration.typeObjetPerdu} »` : ''}. Les détails de l'objet ne sont
          pas affichés : présentez-vous au poste avec vos justificatifs.
        </div>
      )}
      {postes.data?.length === 0 && (
        <p className="py-4 text-center text-muted">
          Aucun poste ne détient d'objet correspondant pour le moment.
        </p>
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

      <DemandePosition />
    </div>
  )
}
