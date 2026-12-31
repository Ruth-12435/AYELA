

// Écran « Mentions légales » : texte fixe, sans appel à l'API
export default function MentionsLegales() {
  return (
    <div className="mx-auto max-w-md space-y-5 p-4">
      <section>
        <h2 className="mb-1 text-lg font-bold">Vos données</h2>
        <p className="text-muted">
          AYELA ne garde que les informations utiles pour retrouver un objet. Vos données sont
          protégées selon les exigences de l'ARTCI.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-lg font-bold">Durée de conservation</h2>
        <p className="text-muted">[DURÉE À DÉFINIR]</p>
      </section>
      <section>
        <h2 className="mb-1 text-lg font-bold">Contact</h2>
        <p className="text-muted">[COORDONNÉES À COMPLÉTER]</p>
      </section>
      
    </div>
  )
}
