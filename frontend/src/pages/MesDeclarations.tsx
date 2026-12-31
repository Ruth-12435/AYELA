import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listerDeclarations, retirerDeclaration } from '../api/declarations'
import { messageGeneral } from '../api/http'
import BadgeStatut from '../components/BadgeStatut'
import { Chargement, ErreurChargement } from '../components/Chargement'
import { formaterDate } from '../lib/dates'

// Écran « Mes déclarations » (citoyen connecté)
export default function MesDeclarations() {
  const client = useQueryClient()
  // Déclaration pour laquelle on demande « Retirer ? » (une seule à la fois)
  const [aConfirmer, setAConfirmer] = useState<string | null>(null)

  const liste = useQuery({ queryKey: ['declarations'], queryFn: listerDeclarations })

  const retrait = useMutation({
    mutationFn: retirerDeclaration,
    onSuccess: async () => {
      setAConfirmer(null)
      await client.invalidateQueries({ queryKey: ['declarations'] })
    },
  })

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <Link
        to="/declarer"
        className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-orange px-4 py-3 font-bold text-white"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Déclarer un objet perdu
      </Link>

      {liste.isPending && <Chargement />}
      {liste.isError && (
        <ErreurChargement message={messageGeneral(liste.error)} onReessayer={() => liste.refetch()} />
      )}
      {liste.data?.length === 0 && (
        <p className="py-4 text-center text-muted">Vous n'avez pas encore de déclaration.</p>
      )}

      {retrait.isError && (
        <p role="alert" className="text-sm text-redt">
          {messageGeneral(retrait.error)}
        </p>
      )}

      {liste.data?.map((declaration) => {
        const enRecherche = declaration.statutDeclaration === 'EN_RECHERCHE'
        return (
          <div
            key={declaration.idDeclaration}
            className="space-y-2 rounded-2xl border border-line bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="font-bold">{declaration.typeObjetPerdu}</div>
              <BadgeStatut statut={declaration.statutDeclaration} />
            </div>
            <div className="text-sm text-muted">
              Perdu vers le {formaterDate(declaration.dateApproximative)} ·{' '}
              {declaration.communeQuartier}
            </div>

            {enRecherche && declaration.aDesCorrespondances && (
              <Link
                to={`/mes-declarations/${declaration.idDeclaration}/postes`}
                className="block rounded-xl bg-soft px-4 py-3 text-center font-semibold text-link"
              >
                Voir les postes correspondants
              </Link>
            )}

            {enRecherche && aConfirmer !== declaration.idDeclaration && (
              <button
                type="button"
                onClick={() => setAConfirmer(declaration.idDeclaration)}
                className="text-sm font-semibold text-muted underline"
              >
                Retirer ma déclaration
              </button>
            )}

            {enRecherche && aConfirmer === declaration.idDeclaration && (
              <div className="space-y-2 rounded-xl bg-soft p-3">
                <p className="text-sm">
                  Retirer cette déclaration ? Elle ne sera plus comparée aux objets trouvés et vous
                  ne recevrez plus de notification pour elle.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={retrait.isPending}
                    onClick={() => retrait.mutate(declaration.idDeclaration)}
                    className="min-h-11 flex-1 rounded-xl bg-red px-3 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {retrait.isPending ? 'Retrait…' : 'Oui, la retirer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAConfirmer(null)}
                    className="min-h-11 flex-1 rounded-xl border border-line bg-card px-3 text-sm font-bold"
                  >
                    Garder
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
