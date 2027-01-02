import { useState, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { changerMaPhoto, lireMonProfil } from '../api/citoyen'
import { messageGeneral } from '../api/http'
import ActivationPush from '../components/ActivationPush'
import { Chargement } from '../components/Chargement'
import { effacerSession, useSession } from '../hooks/useSession'
import { useTheme, type Preference } from '../hooks/useTheme'

const TAILLE_MAX_PHOTO = 5 * 1024 * 1024

const choixApparence: { id: Preference; texte: string }[] = [
  { id: 'clair', texte: 'Clair' },
  { id: 'sombre', texte: 'Sombre' },
  { id: 'auto', texte: 'Automatique' },
]

// Écran « Paramètres » (citoyen connecté) : profil, apparence, déconnexion
export default function Parametres() {
  const session = useSession()
  const navigate = useNavigate()
  const client = useQueryClient()
  const { preference, choisir } = useTheme()
  const [erreurPhoto, setErreurPhoto] = useState('')

  const profil = useQuery({
    queryKey: ['profil'],
    queryFn: () => lireMonProfil(session!.citoyen),
    enabled: session !== null,
  })

  const photo = useMutation({
    mutationFn: changerMaPhoto,
    onSuccess: () => client.invalidateQueries({ queryKey: ['profil'] }),
  })

  function choisirPhoto(evenement: ChangeEvent<HTMLInputElement>) {
    const fichier = evenement.target.files?.[0]
    setErreurPhoto('')
    if (!fichier) return
    if (!fichier.type.startsWith('image/')) {
      setErreurPhoto('Choisissez un fichier image.')
      return
    }
    if (fichier.size > TAILLE_MAX_PHOTO) {
      setErreurPhoto('La photo ne doit pas dépasser 5 Mo.')
      return
    }
    photo.mutate(fichier)
  }

  function deconnecter() {
    navigate('/', { replace: true })
    effacerSession()
  }

  const citoyen = profil.data ?? session?.citoyen
  const initiales = citoyen
    ? `${citoyen.prenomCitoyen.charAt(0)}${citoyen.nomCitoyen.charAt(0)}`.toUpperCase()
    : ''

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <section className="space-y-3 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-bold">Mon profil</h2>
        {profil.isPending && !citoyen && <Chargement />}
        {citoyen && (
          <>
            <div className="flex items-center gap-4">
              {citoyen.photoUrl ? (
                <img
                  src={citoyen.photoUrl}
                  alt="Ma photo"
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-soft text-2xl font-bold text-link"
                >
                  {initiales}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-bold">
                  {citoyen.prenomCitoyen} {citoyen.nomCitoyen}
                </div>
                <div className="text-sm text-muted">{citoyen.telephoneCitoyen}</div>
              </div>
            </div>

            <label className="block">
              <span className="inline-block cursor-pointer rounded-xl bg-soft px-4 py-2 font-semibold text-link">
                {photo.isPending ? 'Envoi…' : citoyen.photoUrl ? 'Changer ma photo' : 'Ajouter une photo'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={choisirPhoto}
                disabled={photo.isPending}
                className="sr-only"
              />
            </label>
            {erreurPhoto && <p className="text-sm text-redt">{erreurPhoto}</p>}
            {photo.isError && (
              <p role="alert" className="text-sm text-redt">
                La photo n'a pas été enregistrée. {messageGeneral(photo.error)}
              </p>
            )}
          </>
        )}
      </section>

      <ActivationPush />

      <section className="space-y-3 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-bold">Apparence</h2>
        <div role="group" aria-label="Apparence" className="flex gap-2">
          {choixApparence.map((choix) => (
            <button
              key={choix.id}
              type="button"
              onClick={() => choisir(choix.id)}
              aria-pressed={preference === choix.id}
              className={`min-h-11 flex-1 rounded-xl px-2 text-sm font-bold ${
                preference === choix.id
                  ? 'border-2 border-blue bg-blue text-white'
                  : 'border border-line bg-card text-ink'
              }`}
            >
              {choix.texte}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={deconnecter}
        className="min-h-13 w-full rounded-2xl border-2 border-line bg-card px-4 py-3 font-bold text-redt"
      >
        Se déconnecter
      </button>

      <Link to="/mentions-legales" className="block text-center text-sm text-muted underline">
        Mentions légales et confidentialité
      </Link>
    </div>
  )
}
