import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { creerDeclaration } from '../api/declarations'
import { Etoile, MentionObligatoire } from '../components/Obligatoire'
import { aujourdhui, hier } from '../lib/dates'
import {
  AVERTISSEMENTS_TYPE,
  COMMUNE_AUTRE,
  COMMUNES,
  TYPES_AVEC_NOM,
  TYPES_OBJET,
} from '../lib/listes'
import { schemaDeclaration, type ChampDeclaration } from '../lib/schemas'

const classeChamp =
  'w-full rounded-xl border border-[#94A3B8] bg-card px-3 py-3 text-ink placeholder:text-muted'

type ChoixDate = 'aujourdhui' | 'hier' | 'autre'

const choixDates: { id: ChoixDate; texte: string }[] = [
  { id: 'aujourdhui', texte: "Aujourd'hui" },
  { id: 'hier', texte: 'Hier' },
  { id: 'autre', texte: 'Autre date' },
]

// Écran « Déclarer un objet perdu » (citoyen connecté)
export default function Declarer() {
  const navigate = useNavigate()
  const client = useQueryClient()
  const [choixDate, setChoixDate] = useState<ChoixDate>('aujourdhui')

  const formulaire = useForm<ChampDeclaration>({
    resolver: zodResolver(schemaDeclaration),
    defaultValues: {
      typeObjetPerdu: '',
      descriptionPerte: '',
      dateApproximative: aujourdhui(),
      communeQuartier: '',
      communeAutre: '',
      nomSurDocument: '',
    },
  })
  const { register, control, handleSubmit, setValue, formState } = formulaire
  const erreurs = formState.errors
  const longueur = (useWatch({ control, name: 'descriptionPerte' }) ?? '').length
  const typeChoisi = useWatch({ control, name: 'typeObjetPerdu' })
  const communeChoisie = useWatch({ control, name: 'communeQuartier' })
  const avertissement = AVERTISSEMENTS_TYPE[typeChoisi]
  const demandeNom = TYPES_AVEC_NOM.includes(typeChoisi)

  const envoi = useMutation({
    mutationFn: creerDeclaration,
    onSuccess: async (declaration) => {
      await client.invalidateQueries({ queryKey: ['declarations'] })
      // L'écran suivant sait ainsi s'il doit chercher les postes correspondants
      navigate('/declaration-enregistree', {
        replace: true,
        state: {
          idDeclaration: declaration.idDeclaration,
          aDesCorrespondances: declaration.aDesCorrespondances,
        },
      })
    },
  })

  function choisirDate(choix: ChoixDate) {
    setChoixDate(choix)
    if (choix === 'aujourdhui') setValue('dateApproximative', aujourdhui(), { shouldValidate: true })
    if (choix === 'hier') setValue('dateApproximative', hier(), { shouldValidate: true })
    if (choix === 'autre') setValue('dateApproximative', '')
  }

  return (
    <div className="mx-auto max-w-md p-4">
      <MentionObligatoire />

      <form
        onSubmit={handleSubmit((valeurs) =>
          envoi.mutate({
            typeObjetPerdu: valeurs.typeObjetPerdu,
            descriptionPerte: valeurs.descriptionPerte,
            dateApproximative: valeurs.dateApproximative,
            communeQuartier:
              valeurs.communeQuartier === COMMUNE_AUTRE
                ? valeurs.communeAutre
                : valeurs.communeQuartier,
            // Le nom n'est envoyé que pour les documents et cartes, et seulement s'il est rempli
            ...(TYPES_AVEC_NOM.includes(valeurs.typeObjetPerdu) && valeurs.nomSurDocument
              ? { nomSurDocument: valeurs.nomSurDocument }
              : {}),
          }),
        )}
        className="mt-4 space-y-5"
        noValidate
      >
        <div>
          <label htmlFor="type" className="mb-1 block font-semibold">
            Type d'objet
            <Etoile />
          </label>
          <select id="type" aria-required="true" className={classeChamp} {...register('typeObjetPerdu')}>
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
          {erreurs.typeObjetPerdu && (
            <p className="mt-1 text-sm text-redt">{erreurs.typeObjetPerdu.message}</p>
          )}
        </div>

        {demandeNom && (
          <div>
            <label htmlFor="nom-document" className="mb-1 block font-semibold">
              Nom inscrit sur le document{' '}
              <span className="font-normal text-muted">(facultatif)</span>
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
              Ce nom aide à retrouver votre objet. Il reste confidentiel : il n'est jamais affiché.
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
            {...register('descriptionPerte')}
          />
          <p className="mt-1 text-right text-xs text-muted">{longueur} / 500</p>
          {erreurs.descriptionPerte && (
            <p className="text-sm text-redt">{erreurs.descriptionPerte.message}</p>
          )}
        </div>

        <div>
          <span id="date-label" className="mb-1 block font-semibold">
            Date approximative
            <Etoile />
          </span>
          <div role="group" aria-labelledby="date-label" className="flex gap-2">
            {choixDates.map((choix) => (
              <button
                key={choix.id}
                type="button"
                onClick={() => choisirDate(choix.id)}
                aria-pressed={choixDate === choix.id}
                className={`min-h-11 flex-1 rounded-xl px-2 text-sm font-bold ${
                  choixDate === choix.id
                    ? 'border-2 border-blue bg-blue text-white'
                    : 'border border-line bg-card text-ink'
                }`}
              >
                {choix.texte}
              </button>
            ))}
          </div>
          {choixDate === 'autre' && (
            <Controller
              control={control}
              name="dateApproximative"
              render={({ field }) => (
                <input
                  type="date"
                  aria-label="Date choisie"
                  max={aujourdhui()}
                  value={field.value}
                  onChange={field.onChange}
                  className={`${classeChamp} mt-2`}
                />
              )}
            />
          )}
          {erreurs.dateApproximative && (
            <p className="mt-1 text-sm text-redt">{erreurs.dateApproximative.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="commune" className="mb-1 block font-semibold">
            Commune ou quartier
            <Etoile />
          </label>
          <select id="commune" aria-required="true" className={classeChamp} {...register('communeQuartier')}>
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
          {erreurs.communeAutre && (
            <p className="mt-1 text-sm text-redt">{erreurs.communeAutre.message}</p>
          )}
          {erreurs.communeQuartier && (
            <p className="mt-1 text-sm text-redt">{erreurs.communeQuartier.message}</p>
          )}
        </div>

        {envoi.isError && (
          <p role="alert" className="text-sm text-redt">
            L'enregistrement a échoué. Vos informations sont conservées : réessayez dans un instant.
          </p>
        )}

        <button
          type="submit"
          disabled={envoi.isPending}
          className="min-h-13 w-full rounded-2xl bg-orange px-4 py-3 font-bold text-white disabled:opacity-60"
        >
          {envoi.isPending ? 'Envoi…' : 'Envoyer'}
        </button>
        <Link
          to="/mes-declarations"
          className="block min-h-13 w-full rounded-2xl border-2 border-line bg-card px-4 py-3 text-center font-bold"
        >
          Annuler
        </Link>
      </form>
    </div>
  )
}
