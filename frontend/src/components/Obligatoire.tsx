export function Etoile() {
  return (
    <span className="text-redt" aria-hidden="true">
      {' '}*
    </span>
  )
}

export function MentionObligatoire() {
  return (
    <p className="mt-2 text-sm text-muted">
      <span className="text-redt" aria-hidden="true">
        *
      </span>{' '}
      Champs obligatoires
    </p>
  )
}
