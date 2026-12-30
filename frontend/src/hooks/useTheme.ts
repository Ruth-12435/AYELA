import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

function themeInitial(): Theme {
  try {
    const sauvegarde = localStorage.getItem('ayela-theme')
    if (sauvegarde === 'light' || sauvegarde === 'dark') return sauvegarde
  } catch {
    // le stockage peut être indisponible : on suit l'appareil
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(themeInitial)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('ayela-theme', theme)
    } catch {
      // sans stockage, le thème n'est pas mémorisé
    }
  }, [theme])

  return {
    theme,
    toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
  }
}