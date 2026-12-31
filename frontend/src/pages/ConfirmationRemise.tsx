import { useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { ErreurApi, messageGeneral } from '../api/http'
import { repondreRemise } from '../api/notifications'
import type { ReponseCitoyen } from '../api/types'
import { useCompteARebours } from '../hooks/useCompteARebours'

const DELAI_REPONSE_MS = 5 * 60 * 1000
const DELAI_MODIFICATION_SECONDES = 60

function messageDeReponse(erreur: unknown): string {
  if (erreur instanceof ErreurApi) {
    if (erreur.statut === 409) {
      return 'Le délai est dépassé : votre réponse ne peut plus être enregistrée. La remise reste comptée.'
    }
    if (erreur.statut === 403) return 'Cette remise ne vous concerne pas.'
    if (erreur.statut === 404) return 'Cette remise est introuvable.'
  }
  return messageGeneral(erreur)
}

// Écran « Confirmation de récupération » : « Avez-vous bien récupéré votre objet ? »
// 5 minutes pour répondre, puis 60 secondes pour modifier sa réponse.
export default function ConfirmationRemise() {
  const { idRemise = '' } = useParams()
  const location = useLocation()
  const dateEnvoi = (location.state as { dateEnvoi?: string } | null)?.dateEnvoi

  // Instant d'ouverture de l'écran : sert à savoir si les 5 minutes sont passées
  const [ouvertA] = useState(() => Date.now())
  const delaiDepasse = dateEnvoi ? ouvertA - Date.parse(dateEnvoi) > DELAI_REPONSE_MS : false

  const [reponse, setReponse] = useState<ReponseCitoyen | null>(null)
  const { reste, demarrer } = useCompteARebours(DELAI_MODIFICATION_SECONDES)

  const envoi = useMutation({
    mutationFn: (choix: ReponseCitoyen) => repondreRemise(idRemise, choix),
    onSuccess: (_remise, choix) => {
      setReponse(choix)
      demarrer()
    },
  })

  if (reponse === null && delaiDepasse && !envoi.isPending) {
    return (
      <div className="mx-auto max-w-md space-y-3 p-6 text-center">
        <h2 className="text-xl font-extrabold">Délai dépassé</h2>
        <p className="text-muted">
          Les 5 minutes pour répondre sont passées. Sans réponse, la remise reste comptée.
        </p>
      </div>
    )
  }

  if (reponse === 'OUI') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-soft">
          <svg
            width="38"
            height="38"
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
        <h2 className="text-xl font-extrabold">Merci pour votre réponse</h2>
        <p className="text-muted">Votre déclaration est résolue.</p>
        <BoutonModifier reste={reste} onClick={() => setReponse(null)} />
      </div>
    )
  }

  if (reponse === 'NON') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-soft">
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#B91C1C"
            strokeWidth="2.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </div>
        <h2 className="text-xl font-extrabold">Remise signalée</h2>
        <p className="text-muted">
          Nous avons noté que vous n'avez pas récupéré votre objet. La remise est contestée et
          l'administrateur est informé.
        </p>
        <BoutonModifier reste={reste} onClick={() => setReponse(null)} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md space-y-3 p-6">
      <h2 className="text-2xl font-extrabold leading-tight">
        Avez-vous bien récupéré votre objet ?
      </h2>
      <p className="text-muted">Un agent a indiqué vous avoir remis votre objet. Vous avez 5 minutes pour répondre.</p>
      {envoi.isError && (
        <p role="alert" className="text-sm text-redt">
          {messageDeReponse(envoi.error)}
        </p>
      )}
      <button
        type="button"
        disabled={envoi.isPending}
        onClick={() => envoi.mutate('OUI')}
        className="min-h-13 w-full rounded-2xl bg-green px-4 py-3 font-bold text-white disabled:opacity-60"
      >
        Oui, je l'ai récupéré
      </button>
      <button
        type="button"
        disabled={envoi.isPending}
        onClick={() => envoi.mutate('NON')}
        className="min-h-13 w-full rounded-2xl border-2 border-line bg-card px-4 py-3 font-bold disabled:opacity-60"
      >
        Non
      </button>
    </div>
  )
}

function BoutonModifier({ reste, onClick }: { reste: number; onClick: () => void }) {
  if (reste <= 0) return <p className="text-sm text-muted">Votre réponse est enregistrée.</p>
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-line bg-card px-4 py-3 font-semibold"
    >
      Modifier ma réponse ({reste} s)
    </button>
  )
}
