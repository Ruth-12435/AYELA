import { useQuery } from '@tanstack/react-query'
import { chargerPhoto } from '../api/agent'

// Photo d'un objet. Elle n'est visible que par un agent connecté : on la télécharge avec le jeton.
export default function Photo({ url, alt }: { url: string; alt: string }) {
  const photo = useQuery({
    queryKey: ['photo', url],
    queryFn: () => chargerPhoto(url),
    staleTime: Infinity,
  })

  if (photo.isError) return <p className="text-sm text-muted">La photo n'a pas pu être chargée.</p>
  if (!photo.data) return <p className="text-sm text-muted">Chargement de la photo…</p>
  return (
    <img
      src={photo.data}
      alt={alt}
      className="max-h-80 w-full rounded-xl border border-line object-contain"
    />
  )
}
