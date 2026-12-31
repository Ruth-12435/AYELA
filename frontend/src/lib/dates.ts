// Petits outils pour afficher et manipuler les dates

function deuxChiffres(n: number): string {
  return String(n).padStart(2, '0')
}

// Date locale au format AAAA-MM-JJ (celui attendu par l'API)
export function versIso(date: Date): string {
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`
}

export function aujourdhui(): string {
  return versIso(new Date())
}

export function hier(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return versIso(date)
}

// « 8 déc. », « aujourd'hui » ou « hier » à partir d'une date AAAA-MM-JJ
export function formaterDate(iso: string): string {
  if (iso === aujourdhui()) return "aujourd'hui"
  if (iso === hier()) return 'hier'
  const [annee, mois, jour] = iso.split('-').map(Number)
  const date = new Date(annee, mois - 1, jour)
  const memeAnnee = annee === new Date().getFullYear()
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    ...(memeAnnee ? {} : { year: 'numeric' }),
  })
}

// « 30 déc. 2026, 14:05 » à partir d'une date-heure complète
export function formaterDateHeure(dateHeure: string): string {
  return new Date(dateHeure).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

// « À l'instant », « Il y a 2 min », « Il y a 3 h », « Hier » ou « 8 déc. »
export function depuis(dateHeure: string): string {
  const date = new Date(dateHeure)
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return "À l'instant"
  if (minutes < 60) return `Il y a ${minutes} min`
  if (versIso(date) === aujourdhui()) return `Il y a ${Math.floor(minutes / 60)} h`
  if (versIso(date) === hier()) return 'Hier'
  return formaterDate(versIso(date))
}
