import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { creerPoste, listerAgents, listerPostesAdmin } from '../../api/admin'
import { messageGeneral } from '../../api/http'
import type { TypePoste } from '../../api/types'
import BadgeTypePoste from '../../components/BadgeTypePoste'
import { Chargement, ErreurChargement } from '../../components/Chargement'
import ChoixPosition from '../../components/ChoixPosition'
import { Etoile, MentionObligatoire } from '../../components/Obligatoire'
import { COMMUNE_AUTRE, COMMUNES } from '../../lib/listes'
import { schemaPoste, type ChampPoste } from '../../lib/schemas'
import {
  classeBouton,
  classeBoutonSecondaire,
  classeChamp,
  classeEnveloppeTableau,
  classeTableau,
  classeTd,
  classeTh,
} from '../../lib/styles'

function versNombre(texte: string): number {
  return Number(texte.trim().replace(',', '.'))
}

// Liste des postes et inscription d'un nouveau poste (administrateur)
export default function PostesAdmin() {
  const [creation, setCreation] = useState(false)
  const [message, setMessage] = useState('')

  const postes = useQuery({ queryKey: ['admin', 'postes'], queryFn: listerPostesAdmin })
  const agents = useQuery({ queryKey: ['admin', 'agents'], queryFn: listerAgents })

  function nombreAgents(idPoste: string): number | null {
    if (!agents.data) return null
    return agents.data.filter((a) => a.poste.idPoste === idPoste && a.compteActif).length
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Postes</h1>
        {!creation && (
          <button
            type="button"
            onClick={() => {
              setCreation(true)
              setMessage('')
            }}
            className={classeBouton}
          >
            Inscrire un poste
          </button>
        )}
      </div>

      {message && (
        <p role="status" className="mt-4 rounded-xl bg-green p-3 font-medium text-white">
          {message}
        </p>
      )}

      {creation && (
        <FormulairePoste
          onTermine={(nom) => {
            setCreation(false)
            if (nom) setMessage(`Le poste « ${nom} » est inscrit. Vous pouvez maintenant y créer des comptes agents.`)
          }}
        />
      )}

      {postes.isPending && <Chargement />}
      {postes.isError && (
        <ErreurChargement message={messageGeneral(postes.error)} onReessayer={() => postes.refetch()} />
      )}

      {postes.isSuccess &&
        (postes.data.length === 0 ? (
          <p className="mt-6 rounded-xl border border-line bg-card p-6 text-center text-muted">
            Aucun poste inscrit pour l'instant.
          </p>
        ) : (
          <div className={`${classeEnveloppeTableau} mt-6`}>
            <table className={classeTableau}>
              <thead>
                <tr>
                  <th scope="col" className={classeTh}>Poste</th>
                  <th scope="col" className={classeTh}>Type</th>
                  <th scope="col" className={classeTh}>Commune</th>
                  <th scope="col" className={classeTh}>Agents actifs</th>
                  <th scope="col" className={classeTh}>Position</th>
                </tr>
              </thead>
              <tbody>
                {postes.data.map((poste) => (
                  <tr key={poste.idPoste}>
                    <td className={`${classeTd} font-medium`}>{poste.nomPoste}</td>
                    <td className={classeTd}>
                      <BadgeTypePoste type={poste.typePoste} />
                    </td>
                    <td className={classeTd}>{poste.commune}</td>
                    <td className={classeTd}>{nombreAgents(poste.idPoste) ?? '…'}</td>
                    <td className={`${classeTd} whitespace-nowrap text-muted`}>
                      {poste.position.latitude.toFixed(4)}, {poste.position.longitude.toFixed(4)}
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

function FormulairePoste({ onTermine }: { onTermine: (nomCree?: string) => void }) {
  const client = useQueryClient()
  const [erreurPosition, setErreurPosition] = useState('')
  const { register, control, handleSubmit, setValue, formState } = useForm<ChampPoste>({
    resolver: zodResolver(schemaPoste),
    defaultValues: {
      nomPoste: '',
      typePoste: '',
      commune: '',
      communeAutre: '',
      latitude: '',
      longitude: '',
    },
  })
  const erreurs = formState.errors
  const communeChoisie = useWatch({ control, name: 'commune' })
  const latitude = useWatch({ control, name: 'latitude' }) ?? ''
  const longitude = useWatch({ control, name: 'longitude' }) ?? ''

  const envoi = useMutation({
    mutationFn: creerPoste,
    onSuccess: async (poste) => {
      await client.invalidateQueries({ queryKey: ['admin', 'postes'] })
      onTermine(poste.nomPoste)
    },
  })

  function choisir(lat: number, lng: number) {
    setErreurPosition('')
    setValue('latitude', lat.toFixed(5), { shouldValidate: true })
    setValue('longitude', lng.toFixed(5), { shouldValidate: true })
  }

  function utiliserMaPosition() {
    setErreurPosition('')
    if (!('geolocation' in navigator)) {
      setErreurPosition("Votre appareil ne permet pas de trouver votre position.")
      return
    }
    navigator.geolocation.getCurrentPosition(
      (p) => choisir(p.coords.latitude, p.coords.longitude),
      () => setErreurPosition("Position indisponible. Cliquez sur la carte ou écrivez les coordonnées."),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <form
      onSubmit={handleSubmit((v) =>
        envoi.mutate({
          nomPoste: v.nomPoste,
          typePoste: v.typePoste as TypePoste,
          commune: v.commune === COMMUNE_AUTRE ? v.communeAutre : v.commune,
          position: { latitude: versNombre(v.latitude), longitude: versNombre(v.longitude) },
        }),
      )}
      className="mt-6 max-w-3xl space-y-4 rounded-xl border border-line bg-card p-4"
      noValidate
    >
      <h2 className="text-lg font-bold">Nouveau poste</h2>
      <MentionObligatoire />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="nomPoste" className="mb-1 block font-medium">
            Nom du poste
            <Etoile />
          </label>
          <input
            id="nomPoste"
            type="text"
            placeholder="Commissariat du 12e arrondissement"
            className={classeChamp}
            {...register('nomPoste')}
          />
          {erreurs.nomPoste && <p className="mt-1 text-sm text-redt">{erreurs.nomPoste.message}</p>}
        </div>

        <div>
          <label htmlFor="typePoste" className="mb-1 block font-medium">
            Type
            <Etoile />
          </label>
          <select id="typePoste" className={classeChamp} {...register('typePoste')}>
            <option value="">Choisir…</option>
            <option value="COMMISSARIAT">Commissariat</option>
            <option value="GENDARMERIE">Gendarmerie</option>
          </select>
          {erreurs.typePoste && <p className="mt-1 text-sm text-redt">{erreurs.typePoste.message}</p>}
        </div>

        <div>
          <label htmlFor="communePoste" className="mb-1 block font-medium">
            Commune
            <Etoile />
          </label>
          <select id="communePoste" className={classeChamp} {...register('commune')}>
            <option value="">Choisir…</option>
            {COMMUNES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value={COMMUNE_AUTRE}>Autre (je précise)</option>
          </select>
          {communeChoisie === COMMUNE_AUTRE && (
            <input
              type="text"
              maxLength={80}
              aria-label="Nom de la commune"
              placeholder="Écrivez la commune"
              className={`${classeChamp} mt-2`}
              {...register('communeAutre')}
            />
          )}
          {erreurs.communeAutre && <p className="mt-1 text-sm text-redt">{erreurs.communeAutre.message}</p>}
          {erreurs.commune && <p className="mt-1 text-sm text-redt">{erreurs.commune.message}</p>}
        </div>
      </div>

      <div>
        <p className="mb-1 font-medium">
          Position du poste
          <Etoile />
        </p>
        <p className="mb-2 text-sm text-muted">
          Cliquez sur la carte à l'endroit du poste, ou utilisez votre position, ou écrivez les coordonnées.
        </p>
        <ChoixPosition latitude={latitude} longitude={longitude} onChoisir={choisir} />
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="latitude" className="mb-1 block text-sm font-medium">Latitude</label>
            <input id="latitude" type="text" inputMode="decimal" placeholder="5.34500" className={classeChamp} {...register('latitude')} />
          </div>
          <div>
            <label htmlFor="longitude" className="mb-1 block text-sm font-medium">Longitude</label>
            <input id="longitude" type="text" inputMode="decimal" placeholder="-4.02000" className={classeChamp} {...register('longitude')} />
          </div>
          <button type="button" onClick={utiliserMaPosition} className={classeBoutonSecondaire}>
            Utiliser ma position
          </button>
        </div>
        {erreurs.latitude && <p className="mt-1 text-sm text-redt">{erreurs.latitude.message}</p>}
        {erreurs.longitude && <p className="mt-1 text-sm text-redt">{erreurs.longitude.message}</p>}
        {erreurPosition && <p className="mt-1 text-sm text-redt">{erreurPosition}</p>}
      </div>

      {envoi.isError && (
        <p role="alert" className="text-sm text-redt">
          {messageGeneral(envoi.error)}
        </p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={envoi.isPending} className={classeBouton}>
          {envoi.isPending ? 'Inscription…' : 'Inscrire le poste'}
        </button>
        <button type="button" onClick={() => onTermine()} disabled={envoi.isPending} className={classeBoutonSecondaire}>
          Annuler
        </button>
      </div>
    </form>
  )
}
