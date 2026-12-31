import { useQuery } from '@tanstack/react-query'
import { MODE_DEMO } from '../api/config'
import { messageGeneral } from '../api/http'
import { lireStatistiques } from '../api/statistiques'
import { Chargement, ErreurChargement } from '../components/Chargement'

// Écran « Statistiques » : ouvert à tous, sans compte
export default function Statistiques() {
  const stats = useQuery({ queryKey: ['statistiques'], queryFn: lireStatistiques })

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      {MODE_DEMO && <p className="text-sm text-muted">Données d'exemple.</p>}

      {stats.isPending && <Chargement />}
      {stats.isError && (
        <ErreurChargement message={messageGeneral(stats.error)} onReessayer={() => stats.refetch()} />
      )}

      {stats.data && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-card p-4">
              <div className="text-3xl font-extrabold text-link">{stats.data.objetsRetrouves}</div>
              <div className="text-sm text-muted">objets retrouvés</div>
            </div>
            <div className="rounded-2xl border border-line bg-card p-4">
              <div className="text-3xl font-extrabold text-link">{stats.data.postesPartenaires}</div>
              <div className="text-sm text-muted">postes partenaires</div>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-line bg-card p-4">
            <h2 className="font-bold">Délai pour retrouver un objet</h2>
            {stats.data.delais.map((delai) => {
              // Chaque barre montre la part de la tranche dans le total des objets retrouvés
              const total = Math.max(
                stats.data.delais.reduce((somme, d) => somme + d.nombre, 0),
                1,
              )
              const part = (delai.nombre / total) * 100
              return (
                <div key={delai.tranche}>
                  <div className="flex justify-between text-sm">
                    <span>{delai.tranche}</span>
                    <b>{delai.nombre}</b>
                  </div>
                  <div className="mt-1 h-2.5 rounded-full bg-soft">
                    <div className="h-2.5 rounded-full bg-blue" style={{ width: `${part}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
