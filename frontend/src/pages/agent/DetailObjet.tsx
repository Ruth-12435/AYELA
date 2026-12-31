import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lireObjet, modifierObjet } from '../../api/agent'
import { ErreurApi, messageGeneral } from '../../api/http'
import { BadgeStatutObjet } from '../../components/BadgesPersonnel'
import { Chargement, ErreurChargement } from '../../components/Chargement'
import FormulaireObjet from '../../components/FormulaireObjet'
import Photo from '../../components/Photo'
import { formaterDate } from '../../lib/dates'
import { classeBoutonOrange, classeBoutonSecondaire } from '../../lib/styles'

// Détail d'un objet du poste : l'agent voit tout, y compris les informations confidentielles
export default function DetailObjet() {
  const { idObjet = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [modification, setModification] = useState(false)
  const cree = (location.state as { cree?: boolean } | null)?.cree === true

  const requete = useQuery({
    queryKey: ['agent', 'objet', idObjet],
    queryFn: () => lireObjet(idObjet),
  })

  const envoi = useMutation({
    mutationFn: (demande: Parameters<typeof modifierObjet>[1]) => modifierObjet(idObjet, demande),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['agent'] })
      setModification(false)
    },
  })

  if (requete.isPending) return <Chargement />
  if (requete.isError) {
    return <ErreurChargement message={messageGeneral(requete.error)} onReessayer={() => requete.refetch()} />
  }
  const objet = requete.data

  const erreurModification = envoi.isError
    ? envoi.error instanceof ErreurApi && envoi.error.statut === 409
      ? envoi.error.message
      : "La modification a échoué. Les informations sont conservées : réessayez dans un instant."
    : undefined

  if (modification) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">Modifier l'objet</h1>
        <FormulaireObjet
          objet={objet}
          libelleBouton="Enregistrer les modifications"
          enCours={envoi.isPending}
          erreur={erreurModification}
          onEnvoyer={(demande) => envoi.mutate(demande)}
          onAnnuler={() => {
            envoi.reset()
            setModification(false)
          }}
        />
      </div>
    )
  }

  const lignes: [string, string | undefined][] = [
    ['Type', objet.typeObjetTrouve],
    ['Description', objet.descriptionObjet],
    ['Signes distinctifs (confidentiel)', objet.signesDistinctifs],
    ['Nom inscrit sur le document (confidentiel)', objet.nomSurDocument],
    ['Trouvé le', formaterDate(objet.dateDecouverte)],
    ['Commune ou quartier', objet.communeDecouverte],
  ]

  return (
    <div className="max-w-2xl">
      {cree && (
        <p role="status" className="mb-4 rounded-xl bg-green p-3 font-medium text-white">
          L'objet est enregistré. Il est « En stock » dans votre poste.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{objet.typeObjetTrouve}</h1>
        <BadgeStatutObjet statut={objet.statutObjet} />
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border border-line bg-card p-4 sm:grid-cols-[14rem_1fr]">
        {lignes
          .filter(([, valeur]) => Boolean(valeur))
          .map(([nom, valeur]) => (
            <div key={nom} className="contents">
              <dt className="text-muted">{nom}</dt>
              <dd className="font-medium">{valeur}</dd>
            </div>
          ))}
      </dl>

      {objet.photoUrl && (
        <div className="mt-4">
          <Photo url={objet.photoUrl} alt={`Photo : ${objet.typeObjetTrouve}`} />
        </div>
      )}

      {objet.statutObjet === 'REMIS' && (
        <p className="mt-4 text-sm text-muted">Cet objet a été remis : il ne peut plus être modifié.</p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {objet.statutObjet === 'EN_STOCK' && (
          <>
            <Link to={`/agent/remise?objet=${objet.idObjet}`} className={classeBoutonOrange}>
              Remettre cet objet
            </Link>
            <button type="button" onClick={() => setModification(true)} className={classeBoutonSecondaire}>
              Modifier
            </button>
          </>
        )}
        <button type="button" onClick={() => navigate('/agent')} className={classeBoutonSecondaire}>
          Retour à la liste
        </button>
      </div>
    </div>
  )
}
