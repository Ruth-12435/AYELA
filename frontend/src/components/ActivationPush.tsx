import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { activerPush, desactiverPush, ErreurPush, lireEtatPush } from '../lib/push'
import { messageGeneral } from '../api/http'

// Carte « Notifications push » : permet au citoyen de recevoir une alerte même hors de l'application
export default function ActivationPush() {
  const client = useQueryClient()
  const etat = useQuery({ queryKey: ['etat-push'], queryFn: lireEtatPush, staleTime: 0 })

  const actualiser = () => client.invalidateQueries({ queryKey: ['etat-push'] })
  const activer = useMutation({ mutationFn: activerPush, onSettled: actualiser })
  const desactiver = useMutation({ mutationFn: desactiverPush, onSettled: actualiser })

  const valeur = etat.data
  if (!valeur || valeur === 'non-supporte') return null

  let erreur = ''
  if (activer.error instanceof ErreurPush) {
    erreur =
      activer.error.code === 'refuse'
        ? "L'autorisation n'a pas été accordée."
        : "Les notifications push ne sont pas encore configurées sur ce serveur."
  } else if (activer.isError) {
    erreur = `L'activation a échoué. ${messageGeneral(activer.error)}`
  }

  return (
    <section className="space-y-2 rounded-2xl border border-line bg-card p-4">
      <h2 className="font-bold">Alertes sur votre téléphone</h2>

      {valeur === 'inactif' && (
        <>
          <p className="text-sm text-muted">
            Soyez prévenu dès qu'un poste enregistre un objet qui ressemble à votre déclaration,
            même si l'application est fermée.
          </p>
          <button
            type="button"
            onClick={() => activer.mutate()}
            disabled={activer.isPending}
            className="min-h-12 w-full rounded-xl bg-blue px-4 py-3 font-bold text-white disabled:opacity-60"
          >
            {activer.isPending ? 'Activation…' : 'Activer les notifications'}
          </button>
          {erreur && (
            <p role="alert" className="text-sm text-redt">
              {erreur}
            </p>
          )}
        </>
      )}

      {valeur === 'actif' && (
        <>
          <p className="text-sm font-semibold text-green">Notifications activées sur cet appareil.</p>
          <button
            type="button"
            onClick={() => desactiver.mutate()}
            disabled={desactiver.isPending}
            className="text-sm text-muted underline disabled:opacity-60"
          >
            Désactiver
          </button>
        </>
      )}

      {valeur === 'refuse' && (
        <p className="text-sm text-muted">
          Les notifications sont bloquées. Pour les activer, autorisez-les pour AYELA dans les
          réglages de votre navigateur, puis revenez ici.
        </p>
      )}
    </section>
  )
}
