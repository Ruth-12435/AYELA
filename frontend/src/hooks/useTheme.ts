import { useSyncExternalStore } from 'react'

// Préférence choisie par la personne : clair, sombre, ou « auto » (suit l'appareil)
export type Preference = 'clair' | 'sombre' | 'auto'
type Theme = 'light' | 'dark'

const CLE = 'ayela-theme'
const requete = window.matchMedia('(prefers-color-scheme: dark)')

function lirePreference(): Preference {
  try {
    const sauvegarde = localStorage.getItem(CLE)
    if (sauvegarde === 'light') return 'clair'
    if (sauvegarde === 'dark') return 'sombre'
  } catch {
    // le stockage peut être indisponible : on suit l'appareil
  }
  return 'auto'
}

function themeEffectif(preference: Preference): Theme {
  if (preference === 'clair') return 'light'
  if (preference === 'sombre') return 'dark'
  return requete.matches ? 'dark' : 'light'
}

type Etat = { preference: Preference; theme: Theme }

function calculer(preference: Preference): Etat {
  return { preference, theme: themeEffectif(preference) }
}

let etat = calculer(lirePreference())
const ecouteurs = new Set<() => void>()

function appliquer() {
  document.documentElement.classList.toggle('dark', etat.theme === 'dark')
}
appliquer()

function changer(preference: Preference) {
  etat = calculer(preference)
  try {
    if (preference === 'auto') localStorage.removeItem(CLE)
    else localStorage.setItem(CLE, preference === 'sombre' ? 'dark' : 'light')
  } catch {
    // sans stockage, le choix n'est pas mémorisé
  }
  appliquer()
  ecouteurs.forEach((ecouteur) => ecouteur())
}

// En mode « auto », on suit l'appareil quand il change de thème
requete.addEventListener('change', () => {
  if (etat.preference !== 'auto') return
  etat = calculer('auto')
  appliquer()
  ecouteurs.forEach((ecouteur) => ecouteur())
})

function abonner(ecouteur: () => void) {
  ecouteurs.add(ecouteur)
  return () => {
    ecouteurs.delete(ecouteur)
  }
}

export function useTheme() {
  const courant = useSyncExternalStore(abonner, () => etat)
  return {
    theme: courant.theme,
    preference: courant.preference,
    choisir: changer,
    // Bouton lune/soleil de l'en-tête : bascule entre clair et sombre
    toggle: () => changer(courant.theme === 'dark' ? 'clair' : 'sombre'),
  }
}
