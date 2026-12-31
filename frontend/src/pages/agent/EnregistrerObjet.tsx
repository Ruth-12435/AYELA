import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { creerObjet } from '../../api/agent'
import { ErreurApi } from '../../api/http'
import FormulaireObjet from '../../components/FormulaireObjet'

// Cas d'utilisation « Enregistrer un objet trouvé » (agent)
export default function EnregistrerObjet() {
  const navigate = useNavigate()
  const client = useQueryClient()

  const envoi = useMutation({
    mutationFn: creerObjet,
    onSuccess: async (objet) => {
      await client.invalidateQueries({ queryKey: ['agent', 'objets'] })
      navigate(`/agent/objets/${objet.idObjet}`, { replace: true, state: { cree: true } })
    },
  })

  const erreur = envoi.isError
    ? envoi.error instanceof ErreurApi && envoi.error.statut === 400
      ? 'Certains champs sont invalides. Vérifiez le formulaire.'
      : "L'enregistrement a échoué. Les informations sont conservées : réessayez dans un instant."
    : undefined

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Enregistrer un objet trouvé</h1>
      <FormulaireObjet
        libelleBouton="Enregistrer l'objet"
        enCours={envoi.isPending}
        erreur={erreur}
        onEnvoyer={(demande) => envoi.mutate(demande)}
        onAnnuler={() => navigate('/agent')}
      />
    </div>
  )
}
