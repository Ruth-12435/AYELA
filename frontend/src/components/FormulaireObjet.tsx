import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Objet, ObjetDemande } from '../api/types'
import { aujourdhui } from '../lib/dates'
import {
  AVERTISSEMENTS_TYPE,
  COMMUNE_AUTRE,
  COMMUNES,
  TYPES_AVEC_NOM,
  TYPES_OBJET,
} from '../lib/listes'
import { schemaObjet, type ChampObjet } from '../lib/schemas'
import {
  classeBouton,
  classeBoutonSecondaire,
  classeChamp,
} from '../lib/styles'
import { Etoile, MentionObligatoire } from './Obligatoire'
import Photo from './Photo'

const TAILLE_MAX_PHOTO = 5 * 1024 * 1024

type Props = {
  objet?: Objet
  libelleBouton: string
  enCours: boolean
  erreur?: string
  onEnvoyer: (demande: ObjetDemande) => void
  onAnnuler: () => void
}

// Formulaire d'un objet trouvé : sert à enregistrer un nouvel objet et à en modifier un
export default function FormulaireObjet({
  objet,
  libelleBouton,
  enCours,
  erreur,
  onEnvoyer,
  onAnnuler,
}: Props) {
  const communeConnue = objet ? COMMUNES.includes(objet.communeDecouverte) : true
  const [photo, setPhoto] = useState<File | null>(null)
  const [erreurPhoto, setErreurPhoto] = useState('')

  const apercu = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo])
  useEffect(() => {
    return () => {
      if (apercu) URL.revokeObjectURL(apercu)
    }
  }, [apercu])

  const { register, control, handleSubmit, formState } = useForm<ChampObjet>({
    resolver: zodResolver(schemaObjet),
    defaultValues: {
      typeObjetTrouve: objet?.typeObjetTrouve ?? '',
      descriptionObjet: objet?.descriptionObjet ?? '',
      dateDecouverte: objet?.dateDecouverte ?? aujourdhui(),
      communeDecouverte: objet ? (communeConnue ? objet.communeDecouverte : COMMUNE_AUTRE) : '',
      communeAutre: objet && !communeConnue ? objet.communeDecouverte : '',
      signesDistinctifs: objet?.signesDistinctifs ?? '',
      nomSurDocument: objet?.nomSurDocument ?? '',
    },
  })
  const erreurs = formState.errors
  const typeChoisi = useWatch({ control, name: 'typeObjetTrouve' })
  const communeChoisie = useWatch({ control, name: 'communeDecouverte' })
  const longueur = (useWatch({ control, name: 'descriptionObjet' }) ?? '').length
  const avertissement = AVERTISSEMENTS_TYPE[typeChoisi]
  const demandeNom = TYPES_AVEC_NOM.includes(typeChoisi)

  function choisirPhoto(fichier: File | undefined) {
    setErreurPhoto('')
    if (!fichier) return
    if (!fichier.type.startsWith('image/')) {
      setErreurPhoto('Choisissez une image (photo).')
      return
    }
    if (fichier.size > TAILLE_MAX_PHOTO) {
      setErreurPhoto('La photo est trop lourde (5 Mo au maximum).')
      return
    }
    setPhoto(fichier)
  }

  function envoyer(valeurs: ChampObjet) {
    onEnvoyer({
      typeObjetTrouve: valeurs.typeObjetTrouve,
      descriptionObjet: valeurs.descriptionObjet,
      dateDecouverte: valeurs.dateDecouverte,
      communeDecouverte:
        valeurs.communeDecouverte === COMMUNE_AUTRE ? valeurs.communeAutre : valeurs.communeDecouverte,
      signesDistinctifs: valeurs.signesDistinctifs || undefined,
      nomSurDocument:
        TYPES_AVEC_NOM.includes(valeurs.typeObjetTrouve) && valeurs.nomSurDocument
          ? valeurs.nomSurDocument
          : undefined,
      photo,
    })
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} className="max-w-2xl space-y-5" noValidate>
      <MentionObligatoire />

      <div>
        <label htmlFor="type" className="mb-1 block font-semibold">
          Type d'objet
          <Etoile />
        </label>
        <select id="type" aria-required="true" className={classeChamp} {...register('typeObjetTrouve')}>
          <option value="">Choisir…</option>
          {TYPES_OBJET.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {avertissement && (
          <p role="note" className="mt-2 rounded-xl bg-yellow p-3 text-sm font-medium text-slate-900">
            {avertissement}
          </p>
        )}
        {erreurs.typeObjetTrouve && (
          <p className="mt-1 text-sm text-redt">{erreurs.typeObjetTrouve.message}</p>
        )}
      </div>

      {demandeNom && (
        <div>
          <label htmlFor="nom-document" className="mb-1 block font-semibold">
            Nom inscrit sur le document <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            id="nom-document"
            type="text"
            maxLength={80}
            autoComplete="off"
            className={classeChamp}
            {...register('nomSurDocument')}
          />
          <p className="mt-1 text-xs text-muted">
            Ce nom aide à retrouver le propriétaire. Il reste confidentiel : jamais montré au citoyen.
          </p>
          {erreurs.nomSurDocument && (
            <p className="text-sm text-redt">{erreurs.nomSurDocument.message}</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="description" className="mb-1 block font-semibold">
          Description
          <Etoile />
        </label>
        <textarea
          id="description"
          rows={3}
          maxLength={500}
          placeholder="Couleur, marque, état…"
          aria-required="true"
          className={classeChamp}
          {...register('descriptionObjet')}
        />
        <p className="mt-1 text-right text-xs text-muted">{longueur} / 500</p>
        {erreurs.descriptionObjet && (
          <p className="text-sm text-redt">{erreurs.descriptionObjet.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="signes" className="mb-1 block font-semibold">
          Signes distinctifs <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <textarea
          id="signes"
          rows={2}
          maxLength={500}
          placeholder="Rayure, autocollant, inscription…"
          className={classeChamp}
          {...register('signesDistinctifs')}
        />
        <p className="mt-1 text-xs text-muted">
          Confidentiel : le citoyen ne les voit jamais. Ils servent à vérifier, au poste, que l'objet est bien à lui.
        </p>
        {erreurs.signesDistinctifs && (
          <p className="text-sm text-redt">{erreurs.signesDistinctifs.message}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="mb-1 block font-semibold">
            Date de découverte
            <Etoile />
          </label>
          <Controller
            control={control}
            name="dateDecouverte"
            render={({ field }) => (
              <input
                id="date"
                type="date"
                max={aujourdhui()}
                aria-required="true"
                value={field.value}
                onChange={field.onChange}
                className={classeChamp}
              />
            )}
          />
          {erreurs.dateDecouverte && (
            <p className="mt-1 text-sm text-redt">{erreurs.dateDecouverte.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="commune" className="mb-1 block font-semibold">
            Commune ou quartier
            <Etoile />
          </label>
          <select id="commune" aria-required="true" className={classeChamp} {...register('communeDecouverte')}>
            <option value="">Choisir…</option>
            {COMMUNES.map((commune) => (
              <option key={commune} value={commune}>
                {commune}
              </option>
            ))}
            <option value={COMMUNE_AUTRE}>Autre (je précise)</option>
          </select>
          {communeChoisie === COMMUNE_AUTRE && (
            <input
              type="text"
              maxLength={80}
              aria-label="Nom de la commune ou du quartier"
              aria-required="true"
              placeholder="Écrivez la commune ou le quartier"
              className={`${classeChamp} mt-2`}
              {...register('communeAutre')}
            />
          )}
          {erreurs.communeAutre && <p className="mt-1 text-sm text-redt">{erreurs.communeAutre.message}</p>}
          {erreurs.communeDecouverte && (
            <p className="mt-1 text-sm text-redt">{erreurs.communeDecouverte.message}</p>
          )}
        </div>
      </div>

      <div>
        <p id="photo-titre" className="mb-1 font-semibold">
          Photo <span className="font-normal text-muted">(facultative)</span>
        </p>
        <input
          id="photo"
          type="file"
          accept="image/*"
          aria-labelledby="photo-titre"
          onChange={(e) => {
            choisirPhoto(e.target.files?.[0])
            e.target.value = ''
          }}
          className="sr-only"
        />
        <label
          htmlFor="photo"
          className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-[#94A3B8] bg-card p-4 hover:bg-soft"
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 text-link"
          >
            <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
            <circle cx="12" cy="14" r="3.5" />
          </svg>
          <span>
            <span className="block font-semibold">
              {photo || objet?.photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
            </span>
            <span className="block text-sm text-muted">
              Visible par les agents seulement, jamais par le citoyen. 5 Mo au maximum.
            </span>
          </span>
        </label>
        {erreurPhoto && <p className="mt-1 text-sm text-redt">{erreurPhoto}</p>}
        {apercu ? (
          <div className="mt-3">
            <img src={apercu} alt="Photo choisie" className="max-h-60 rounded-xl border border-line" />
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="mt-2 text-sm font-semibold text-link"
            >
              Retirer cette photo
            </button>
          </div>
        ) : (
          objet?.photoUrl && (
            <div className="mt-3">
              <p className="mb-1 text-sm text-muted">Photo actuelle (gardée si vous n'en choisissez pas une autre)</p>
              <Photo url={objet.photoUrl} alt="Photo actuelle de l'objet" />
            </div>
          )
        )}
      </div>

      {erreur && (
        <p role="alert" className="text-sm text-redt">
          {erreur}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={enCours} className={classeBouton}>
          {enCours ? 'Envoi…' : libelleBouton}
        </button>
        <button type="button" onClick={onAnnuler} disabled={enCours} className={classeBoutonSecondaire}>
          Annuler
        </button>
      </div>
    </form>
  )
}
