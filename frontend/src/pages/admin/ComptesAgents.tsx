import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  changerStatutAgent,
  creerAgent,
  listerAgents,
  listerPostesAdmin,
  messageErreurAdmin,
  reinitialiserMotDePasse,
} from '../../api/admin'
import { messageGeneral } from '../../api/http'
import { BadgeCompte } from '../../components/BadgesPersonnel'
import { Chargement, ErreurChargement } from '../../components/Chargement'
import {
  schemaAgent,
  schemaReinitialisation,
  type ChampAgent,
  type ChampReinitialisation,
} from '../../lib/schemas'
import {
  classeBouton,
  classeBoutonDanger,
  classeBoutonSecondaire,
  classeChamp,
  classeEnveloppeTableau,
  classeTableau,
  classeTd,
  classeTh,
} from '../../lib/styles'

// Création des comptes des agents (faite par l'administrateur, au poste), activation et désactivation
export default function ComptesAgents() {
  const client = useQueryClient()
  const [creation, setCreation] = useState(false)
  const [aDesactiver, setADesactiver] = useState<string | null>(null)
  const [aReinitialiser, setAReinitialiser] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const agents = useQuery({ queryKey: ['admin', 'agents'], queryFn: listerAgents })

  const statut = useMutation({
    mutationFn: ({ idAgent, actif }: { idAgent: string; actif: boolean }) =>
      changerStatutAgent(idAgent, actif),
    onSuccess: async (agent) => {
      await client.invalidateQueries({ queryKey: ['admin', 'agents'] })
      setADesactiver(null)
      setMessage(
        agent.compteActif
          ? `Le compte de ${agent.nomAgent} est réactivé.`
          : `Le compte de ${agent.nomAgent} est désactivé : il ne peut plus se connecter.`,
      )
    },
  })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Comptes des agents</h1>
        {!creation && (
          <button
            type="button"
            onClick={() => {
              setCreation(true)
              setMessage('')
            }}
            className={classeBouton}
          >
            Créer un compte agent
          </button>
        )}
      </div>

      {message && (
        <p role="status" className="mt-4 rounded-xl bg-green p-3 font-medium text-white">
          {message}
        </p>
      )}

      {creation && (
        <FormulaireAgent
          onTermine={(nom) => {
            setCreation(false)
            if (nom) setMessage(`Le compte de ${nom} est créé. Il choisira son mot de passe à sa première connexion.`)
          }}
        />
      )}

      {agents.isPending && <Chargement />}
      {agents.isError && (
        <ErreurChargement message={messageGeneral(agents.error)} onReessayer={() => agents.refetch()} />
      )}

      {agents.isSuccess &&
        (agents.data.length === 0 ? (
          <p className="mt-6 rounded-xl border border-line bg-card p-6 text-center text-muted">
            Aucun compte agent pour l'instant.
          </p>
        ) : (
          <div className={`${classeEnveloppeTableau} mt-6`}>
            <table className={classeTableau}>
              <thead>
                <tr>
                  <th scope="col" className={classeTh}>Nom</th>
                  <th scope="col" className={classeTh}>Identifiant</th>
                  <th scope="col" className={classeTh}>Poste</th>
                  <th scope="col" className={classeTh}>Compte</th>
                  <th scope="col" className={classeTh}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {agents.data.map((agent) => (
                  <FragmentAgent
                    key={agent.idAgent}
                    nom={agent.nomAgent}
                    identifiant={agent.identifiantAgent}
                    poste={agent.poste.nomPoste}
                    actif={agent.compteActif}
                    desactivation={aDesactiver === agent.idAgent}
                    reinitialisation={aReinitialiser === agent.idAgent}
                    enCours={statut.isPending}
                    erreurStatut={
                      statut.isError && aDesactiver === agent.idAgent ? messageGeneral(statut.error) : ''
                    }
                    onDemanderDesactivation={() => {
                      setADesactiver(agent.idAgent)
                      setAReinitialiser(null)
                      statut.reset()
                    }}
                    onConfirmerDesactivation={() => statut.mutate({ idAgent: agent.idAgent, actif: false })}
                    onAnnulerDesactivation={() => setADesactiver(null)}
                    onReactiver={() => {
                      setMessage('')
                      statut.mutate({ idAgent: agent.idAgent, actif: true })
                    }}
                    onDemanderReinitialisation={() => {
                      setAReinitialiser(agent.idAgent)
                      setADesactiver(null)
                      setMessage('')
                    }}
                    formulaireReinitialisation={
                      <FormulaireReinitialisation
                        idAgent={agent.idAgent}
                        onTermine={(ok) => {
                          setAReinitialiser(null)
                          if (ok) {
                            setMessage(
                              `Nouveau mot de passe de départ enregistré pour ${agent.nomAgent}. Il devra en choisir un nouveau à sa prochaine connexion.`,
                            )
                          }
                        }}
                      />
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  )
}

type PropsLigne = {
  nom: string
  identifiant: string
  poste: string
  actif: boolean
  desactivation: boolean
  reinitialisation: boolean
  enCours: boolean
  erreurStatut: string
  onDemanderDesactivation: () => void
  onConfirmerDesactivation: () => void
  onAnnulerDesactivation: () => void
  onReactiver: () => void
  onDemanderReinitialisation: () => void
  formulaireReinitialisation: React.ReactNode
}

function FragmentAgent(p: PropsLigne) {
  return (
    <>
      <tr>
        <td className={`${classeTd} font-medium`}>{p.nom}</td>
        <td className={classeTd}>{p.identifiant}</td>
        <td className={classeTd}>{p.poste}</td>
        <td className={classeTd}>
          <BadgeCompte actif={p.actif} />
        </td>
        <td className={classeTd}>
          {p.desactivation ? (
            <div>
              <p className="mb-2 font-medium">Désactiver ce compte ?</p>
              {p.erreurStatut && <p className="mb-2 text-sm text-redt">{p.erreurStatut}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={p.onConfirmerDesactivation}
                  disabled={p.enCours}
                  className={`${classeBoutonDanger} px-3 py-1.5 text-sm`}
                >
                  Oui, désactiver
                </button>
                <button
                  type="button"
                  onClick={p.onAnnulerDesactivation}
                  className={`${classeBoutonSecondaire} px-3 py-1.5 text-sm`}
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {p.actif ? (
                <button
                  type="button"
                  onClick={p.onDemanderDesactivation}
                  className="font-semibold text-redt"
                  aria-label={`Désactiver le compte de ${p.nom}`}
                >
                  Désactiver
                </button>
              ) : (
                <button
                  type="button"
                  onClick={p.onReactiver}
                  disabled={p.enCours}
                  className="font-semibold text-link"
                  aria-label={`Réactiver le compte de ${p.nom}`}
                >
                  Réactiver
                </button>
              )}
              <button
                type="button"
                onClick={p.onDemanderReinitialisation}
                className="font-semibold text-link"
                aria-label={`Nouveau mot de passe pour ${p.nom}`}
              >
                Nouveau mot de passe
              </button>
            </div>
          )}
        </td>
      </tr>
      {p.reinitialisation && (
        <tr>
          <td colSpan={5} className={`${classeTd} bg-soft`}>
            {p.formulaireReinitialisation}
          </td>
        </tr>
      )}
    </>
  )
}

function FormulaireAgent({ onTermine }: { onTermine: (nomCree?: string) => void }) {
  const client = useQueryClient()
  const postes = useQuery({ queryKey: ['admin', 'postes'], queryFn: listerPostesAdmin })
  const { register, handleSubmit, formState } = useForm<ChampAgent>({
    resolver: zodResolver(schemaAgent),
    defaultValues: { nomAgent: '', identifiantAgent: '', motDePasseProvisoire: '', idPoste: '' },
  })
  const erreurs = formState.errors

  const envoi = useMutation({
    mutationFn: creerAgent,
    onSuccess: async (agent) => {
      await client.invalidateQueries({ queryKey: ['admin', 'agents'] })
      onTermine(agent.nomAgent)
    },
  })

  return (
    <form
      onSubmit={handleSubmit((valeurs) => envoi.mutate({ ...valeurs, nomAgent: valeurs.nomAgent.trim(), identifiantAgent: valeurs.identifiantAgent.trim() }))}
      className="mt-6 max-w-2xl space-y-4 rounded-xl border border-line bg-card p-4"
      noValidate
    >
      <h2 className="text-lg font-bold">Nouveau compte agent</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nomAgent" className="mb-1 block font-medium">Nom et prénom</label>
          <input id="nomAgent" type="text" autoComplete="off" className={classeChamp} {...register('nomAgent')} />
          {erreurs.nomAgent && <p className="mt-1 text-sm text-redt">{erreurs.nomAgent.message}</p>}
        </div>
        <div>
          <label htmlFor="identifiantAgent" className="mb-1 block font-medium">Identifiant</label>
          <input
            id="identifiantAgent"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className={classeChamp}
            {...register('identifiantAgent')}
          />
          {erreurs.identifiantAgent && (
            <p className="mt-1 text-sm text-redt">{erreurs.identifiantAgent.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="idPoste" className="mb-1 block font-medium">Poste</label>
          <select id="idPoste" className={classeChamp} {...register('idPoste')}>
            <option value="">Choisir…</option>
            {(postes.data ?? []).map((poste) => (
              <option key={poste.idPoste} value={poste.idPoste}>
                {poste.nomPoste}
              </option>
            ))}
          </select>
          {erreurs.idPoste && <p className="mt-1 text-sm text-redt">{erreurs.idPoste.message}</p>}
        </div>
        <div>
          <label htmlFor="motDePasseProvisoire" className="mb-1 block font-medium">
            Mot de passe de départ
          </label>
          <input
            id="motDePasseProvisoire"
            type="text"
            autoComplete="off"
            className={classeChamp}
            {...register('motDePasseProvisoire')}
          />
          {erreurs.motDePasseProvisoire && (
            <p className="mt-1 text-sm text-redt">{erreurs.motDePasseProvisoire.message}</p>
          )}
        </div>
      </div>

      <p className="text-sm text-muted">
        Donnez ce mot de passe de départ à l'agent. À sa première connexion, il devra choisir son
        propre mot de passe : vous ne le connaîtrez pas.
      </p>

      {envoi.isError && (
        <p role="alert" className="text-sm text-redt">
          {messageErreurAdmin(envoi.error)}
        </p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={envoi.isPending} className={classeBouton}>
          {envoi.isPending ? 'Création…' : 'Créer le compte'}
        </button>
        <button type="button" onClick={() => onTermine()} disabled={envoi.isPending} className={classeBoutonSecondaire}>
          Annuler
        </button>
      </div>
    </form>
  )
}

function FormulaireReinitialisation({
  idAgent,
  onTermine,
}: {
  idAgent: string
  onTermine: (ok: boolean) => void
}) {
  const { register, handleSubmit, formState } = useForm<ChampReinitialisation>({
    resolver: zodResolver(schemaReinitialisation),
    defaultValues: { motDePasseProvisoire: '' },
  })
  const envoi = useMutation({
    mutationFn: (valeurs: ChampReinitialisation) =>
      reinitialiserMotDePasse(idAgent, valeurs.motDePasseProvisoire),
    onSuccess: () => onTermine(true),
  })

  return (
    <form onSubmit={handleSubmit((v) => envoi.mutate(v))} className="max-w-md space-y-3" noValidate>
      <label htmlFor={`reinit-${idAgent}`} className="block font-medium">
        Nouveau mot de passe de départ
      </label>
      <input
        id={`reinit-${idAgent}`}
        type="text"
        autoComplete="off"
        className={classeChamp}
        {...register('motDePasseProvisoire')}
      />
      {formState.errors.motDePasseProvisoire && (
        <p className="text-sm text-redt">{formState.errors.motDePasseProvisoire.message}</p>
      )}
      <p className="text-sm text-muted">
        Donnez-le à l'agent : il devra en choisir un nouveau à sa prochaine connexion.
      </p>
      {envoi.isError && <p role="alert" className="text-sm text-redt">{messageGeneral(envoi.error)}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={envoi.isPending} className={classeBouton}>
          {envoi.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        <button type="button" onClick={() => onTermine(false)} className={classeBoutonSecondaire}>
          Annuler
        </button>
      </div>
    </form>
  )
}
