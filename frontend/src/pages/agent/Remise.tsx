import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listerDeclarationsAgent, listerObjets, remettreObjet } from '../../api/agent'
import { ErreurApi, messageGeneral } from '../../api/http'
import { Chargement, ErreurChargement } from '../../components/Chargement'
import { formaterDate } from '../../lib/dates'
import {
  classeBoutonOrange,
  classeBoutonSecondaire,
  classeChamp,
} from '../../lib/styles'

function sansAccent(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// Cas d'utilisation « Remettre l'objet » : l'agent choisit l'objet et la déclaration du citoyen
// présent au poste, puis confirme. La vérification de l'identité se fait en face à face.
export default function Remise() {
  const client = useQueryClient()
  const [parametres] = useSearchParams()
  const [idObjet, setIdObjet] = useState(parametres.get('objet') ?? '')
  const [idDeclaration, setIdDeclaration] = useState('')
  const [recherche, setRecherche] = useState('')
  const [confirmation, setConfirmation] = useState(false)

  const objets = useQuery({ queryKey: ['agent', 'objets'], queryFn: () => listerObjets() })
  const declarations = useQuery({
    queryKey: ['agent', 'declarations'],
    queryFn: listerDeclarationsAgent,
  })

  const remise = useMutation({
    mutationFn: () => remettreObjet(idObjet, idDeclaration),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: ['agent'] })
    },
  })

  if (objets.isPending || declarations.isPending) return <Chargement />
  if (objets.isError || declarations.isError) {
    return (
      <ErreurChargement
        message={messageGeneral(objets.error ?? declarations.error)}
        onReessayer={() => {
          void objets.refetch()
          void declarations.refetch()
        }}
      />
    )
  }

  if (remise.isSuccess) {
    return (
      <div className="max-w-xl">
        <p role="status" className="rounded-xl bg-green p-4 font-medium text-white">
          L'objet est remis. La déclaration est résolue. Le citoyen est invité à confirmer qu'il a
          bien récupéré son objet.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/agent" className={classeBoutonOrange}>
            Retour au tableau de bord
          </Link>
          <button
            type="button"
            onClick={() => {
              remise.reset()
              setIdObjet('')
              setIdDeclaration('')
              setConfirmation(false)
            }}
            className={classeBoutonSecondaire}
          >
            Faire une autre remise
          </button>
        </div>
      </div>
    )
  }

  const enStock = objets.data.filter((o) => o.statutObjet === 'EN_STOCK')
  const objet = enStock.find((o) => o.idObjet === idObjet)
  const motCle = sansAccent(recherche.trim())
  const visibles = declarations.data.filter(
    (d) =>
      !motCle ||
      sansAccent(`${d.prenomCitoyen} ${d.nomCitoyen} ${d.typeObjetPerdu} ${d.descriptionPerte}`).includes(
        motCle,
      ),
  )
  const declaration = declarations.data.find((d) => d.idDeclaration === idDeclaration)

  const erreur = remise.isError
    ? remise.error instanceof ErreurApi && remise.error.statut === 409
      ? 'Objet déjà remis ou déclaration déjà résolue. Actualisez la liste.'
      : "La remise a échoué. Aucune modification n'a été faite : réessayez dans un instant."
    : undefined

  return (
    <div>
      <h1 className="text-2xl font-bold">Remettre un objet</h1>
      <p className="mt-1 text-muted">
        Vérifiez l'identité du citoyen, puis choisissez l'objet et sa déclaration.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="titre-objet">
          <h2 id="titre-objet" className="mb-3 text-lg font-bold">
            1. Objet à remettre
          </h2>
          {enStock.length === 0 ? (
            <p className="rounded-xl border border-line bg-card p-4 text-muted">
              Aucun objet en stock dans votre poste.
            </p>
          ) : (
            <ul className="space-y-2">
              {enStock.map((o) => (
                <li key={o.idObjet}>
                  <label
                    className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${
                      idObjet === o.idObjet ? 'border-2 border-blue bg-soft' : 'border-line bg-card'
                    }`}
                  >
                    <input
                      type="radio"
                      name="objet"
                      value={o.idObjet}
                      checked={idObjet === o.idObjet}
                      onChange={() => {
                        setIdObjet(o.idObjet)
                        setConfirmation(false)
                      }}
                      className="mt-1"
                    />
                    <span>
                      <span className="block font-semibold">{o.typeObjetTrouve}</span>
                      <span className="block text-sm">{o.descriptionObjet}</span>
                      <span className="block text-xs text-muted">
                        Trouvé le {formaterDate(o.dateDecouverte)} · {o.communeDecouverte}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="titre-declaration">
          <h2 id="titre-declaration" className="mb-3 text-lg font-bold">
            2. Déclaration du citoyen
          </h2>
          <label htmlFor="recherche" className="sr-only">
            Rechercher une déclaration
          </label>
          <input
            id="recherche"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par nom ou par type…"
            className={`${classeChamp} mb-3`}
          />
          {visibles.length === 0 ? (
            <p className="rounded-xl border border-line bg-card p-4 text-muted">
              {declarations.data.length === 0
                ? 'Aucune déclaration en recherche.'
                : 'Aucune déclaration ne correspond à la recherche.'}
            </p>
          ) : (
            <ul className="space-y-2">
              {visibles.map((d) => (
                <li key={d.idDeclaration}>
                  <label
                    className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${
                      idDeclaration === d.idDeclaration ? 'border-2 border-blue bg-soft' : 'border-line bg-card'
                    }`}
                  >
                    <input
                      type="radio"
                      name="declaration"
                      value={d.idDeclaration}
                      checked={idDeclaration === d.idDeclaration}
                      onChange={() => {
                        setIdDeclaration(d.idDeclaration)
                        setConfirmation(false)
                      }}
                      className="mt-1"
                    />
                    <span>
                      <span className="block font-semibold">
                        {d.prenomCitoyen} {d.nomCitoyen}
                      </span>
                      <span className="block text-sm">
                        {d.typeObjetPerdu} : {d.descriptionPerte}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-8 max-w-2xl rounded-xl border border-line bg-card p-4">
        {!objet || !declaration ? (
          <p key="vide" className="text-muted">Choisissez un objet et une déclaration pour continuer.</p>
        ) : !confirmation ? (
          <div key="choix" className="flex flex-wrap items-center gap-4">
            <p className="flex-1">
              <span>{`Remettre « ${objet.typeObjetTrouve} » à ${declaration.prenomCitoyen} ${declaration.nomCitoyen} ?`}</span>
            </p>
            <button type="button" onClick={() => setConfirmation(true)} className={classeBoutonOrange}>
              Remettre l'objet
            </button>
          </div>
        ) : (
          <div key="confirmation">
            <p>
              <strong>Confirmer la remise ?</strong>
              <span> L'objet passera à « Remis » et la déclaration à « Résolue ». Cette action ne peut pas être annulée.</span>
            </p>
            {erreur && (
              <p role="alert" className="mt-2 text-sm text-redt">
                {erreur}
              </p>
            )}
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                disabled={remise.isPending}
                onClick={() => remise.mutate()}
                className={classeBoutonOrange}
              >
                {remise.isPending ? 'Remise…' : 'Oui, remettre'}
              </button>
              <button
                type="button"
                disabled={remise.isPending}
                onClick={() => {
                  remise.reset()
                  setConfirmation(false)
                }}
                className={classeBoutonSecondaire}
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
