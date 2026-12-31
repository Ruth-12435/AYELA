import { useQuery } from '@tanstack/react-query'
import { listerRemisesContestees } from '../../api/admin'
import { messageGeneral } from '../../api/http'
import { Chargement, ErreurChargement } from '../../components/Chargement'
import { formaterDateHeure } from '../../lib/dates'
import { classeEnveloppeTableau, classeTableau, classeTd, classeTh } from '../../lib/styles'

// Remises pour lesquelles le citoyen a répondu « Non » : consultation seule
export default function RemisesContestees() {
  const requete = useQuery({ queryKey: ['admin', 'contestees'], queryFn: listerRemisesContestees })

  return (
    <div>
      <h1 className="text-2xl font-bold">Remises contestées</h1>
      <p className="mt-1 max-w-2xl text-muted">
        Remises pour lesquelles le citoyen a répondu « Non » à la question « Avez-vous bien récupéré
        votre objet ? ». Elles ne sont plus comptées dans les statistiques.
      </p>

      {requete.isPending && <Chargement />}
      {requete.isError && (
        <ErreurChargement message={messageGeneral(requete.error)} onReessayer={() => requete.refetch()} />
      )}

      {requete.isSuccess &&
        (requete.data.length === 0 ? (
          <p className="mt-6 rounded-xl border border-line bg-card p-6 text-center text-muted">
            Aucune remise contestée.
          </p>
        ) : (
          <div className={`${classeEnveloppeTableau} mt-6`}>
            <table className={classeTableau}>
              <thead>
                <tr>
                  <th scope="col" className={classeTh}>Remise du</th>
                  <th scope="col" className={classeTh}>Objet</th>
                  <th scope="col" className={classeTh}>Poste</th>
                  <th scope="col" className={classeTh}>Agent</th>
                  <th scope="col" className={classeTh}>Réponse du citoyen</th>
                </tr>
              </thead>
              <tbody>
                {requete.data.map((r) => (
                  <tr key={r.idRemise}>
                    <td className={`${classeTd} whitespace-nowrap`}>{formaterDateHeure(r.dateRemise)}</td>
                    <td className={`${classeTd} font-medium`}>{r.typeObjet}</td>
                    <td className={classeTd}>{r.poste}</td>
                    <td className={classeTd}>{r.nomAgent}</td>
                    <td className={`${classeTd} whitespace-nowrap`}>
                      Non{r.dateReponse ? `, le ${formaterDateHeure(r.dateReponse)}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  )
}
