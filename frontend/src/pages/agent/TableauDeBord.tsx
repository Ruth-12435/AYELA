import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listerObjets } from '../../api/agent'
import { messageGeneral } from '../../api/http'
import type { StatutObjet } from '../../api/types'
import { BadgeStatutObjet } from '../../components/BadgesPersonnel'
import { Chargement, ErreurChargement } from '../../components/Chargement'
import { useSessionPersonnel } from '../../hooks/useSession'
import { formaterDate } from '../../lib/dates'
import {
  classeBoutonOrange,
  classeBoutonSecondaire,
  classeEnveloppeTableau,
  classeTableau,
  classeTd,
  classeTh,
} from '../../lib/styles'

type Filtre = 'TOUS' | StatutObjet

const filtres: { id: Filtre; texte: string }[] = [
  { id: 'TOUS', texte: 'Tous' },
  { id: 'EN_STOCK', texte: 'En stock' },
  { id: 'REMIS', texte: 'Remis' },
]

// Accueil de l'agent : les objets de son poste et les deux actions principales
export default function TableauDeBord() {
  const session = useSessionPersonnel()
  const [filtre, setFiltre] = useState<Filtre>('TOUS')

  const requete = useQuery({ queryKey: ['agent', 'objets'], queryFn: () => listerObjets() })

  const objets = requete.data ?? []
  const enStock = objets.filter((o) => o.statutObjet === 'EN_STOCK').length
  const remis = objets.filter((o) => o.statutObjet === 'REMIS').length
  const visibles = filtre === 'TOUS' ? objets : objets.filter((o) => o.statutObjet === filtre)

  return (
    <div>
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      {session?.poste && <p className="mt-1 text-muted">{session.poste.nomPoste}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/agent/objets/nouveau" className={classeBoutonOrange}>
          Enregistrer un objet trouvé
        </Link>
        <Link to="/agent/remise" className={classeBoutonSecondaire}>
          Remettre un objet
        </Link>
      </div>

      {requete.isPending && <Chargement />}
      {requete.isError && (
        <ErreurChargement message={messageGeneral(requete.error)} onReessayer={() => requete.refetch()} />
      )}

      {requete.isSuccess && (
        <>
          <div className="mt-6 grid max-w-xl grid-cols-3 gap-3">
            {[
              ['Objets', objets.length],
              ['En stock', enStock],
              ['Remis', remis],
            ].map(([nom, nombre]) => (
              <div key={nom} className="rounded-xl border border-line bg-card p-4">
                <p className="text-3xl font-bold">{nombre}</p>
                <p className="text-sm text-muted">{nom}</p>
              </div>
            ))}
          </div>

          <div role="group" aria-label="Filtrer par statut" className="mt-8 flex gap-2">
            {filtres.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltre(f.id)}
                aria-pressed={filtre === f.id}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                  filtre === f.id ? 'bg-blue text-white' : 'border border-line bg-card'
                }`}
              >
                {f.texte}
              </button>
            ))}
          </div>

          {visibles.length === 0 ? (
            <p className="mt-6 rounded-xl border border-line bg-card p-6 text-center text-muted">
              {objets.length === 0
                ? "Aucun objet enregistré pour l'instant."
                : 'Aucun objet avec ce statut.'}
            </p>
          ) : (
            <div className={`${classeEnveloppeTableau} mt-4`}>
              <table className={classeTableau}>
                <thead>
                  <tr>
                    <th scope="col" className={classeTh}>Type</th>
                    <th scope="col" className={classeTh}>Description</th>
                    <th scope="col" className={classeTh}>Trouvé le</th>
                    <th scope="col" className={classeTh}>Commune</th>
                    <th scope="col" className={classeTh}>Statut</th>
                    <th scope="col" className={classeTh}>
                      <span className="sr-only">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((objet) => (
                    <tr key={objet.idObjet}>
                      <td className={`${classeTd} font-medium`}>{objet.typeObjetTrouve}</td>
                      <td className={`${classeTd} max-w-xs truncate`} title={objet.descriptionObjet}>
                        {objet.descriptionObjet}
                      </td>
                      <td className={`${classeTd} whitespace-nowrap`}>{formaterDate(objet.dateDecouverte)}</td>
                      <td className={classeTd}>{objet.communeDecouverte}</td>
                      <td className={classeTd}>
                        <BadgeStatutObjet statut={objet.statutObjet} />
                      </td>
                      <td className={classeTd}>
                        <Link
                          to={`/agent/objets/${objet.idObjet}`}
                          className="font-semibold text-link"
                          aria-label={`Voir : ${objet.typeObjetTrouve}`}
                        >
                          Voir
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
