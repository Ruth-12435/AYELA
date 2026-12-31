import {
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react'

const NOMBRE = 6

type Props = {
  valeur: string
  onChange: (code: string) => void
}

export default function SaisieCode({ valeur, onChange }: Props) {
  const champs = useRef<(HTMLInputElement | null)[]>([])
  const chiffres = Array.from({ length: NOMBRE }, (_, i) => valeur[i] ?? '')

  function aller(index: number) {
    champs.current[Math.min(index, NOMBRE - 1)]?.focus()
  }

  function changer(index: number, evenement: ChangeEvent<HTMLInputElement>) {
    const saisi = evenement.target.value.replace(/\D/g, '')
    if (!saisi) {
      // case effacée : les chiffres suivants se décalent
      onChange(valeur.slice(0, index) + valeur.slice(index + 1))
      return
    }
    // plusieurs chiffres d'un coup (remplissage automatique) : on les répartit
    const ajout = saisi.length > 2 ? saisi : saisi.slice(-1)
    const nouveau = (valeur.slice(0, index) + ajout + valeur.slice(index + 1)).slice(0, NOMBRE)
    onChange(nouveau)
    aller(index + ajout.length)
  }

  function toucheEnfoncee(index: number, evenement: KeyboardEvent<HTMLInputElement>) {
    if (evenement.key === 'Backspace' && !chiffres[index] && index > 0) {
      aller(index - 1)
    }
  }

  function coller(evenement: ClipboardEvent<HTMLInputElement>) {
    const texte = evenement.clipboardData.getData('text').replace(/\D/g, '').slice(0, NOMBRE)
    if (!texte) return
    evenement.preventDefault()
    onChange(texte)
    aller(texte.length)
  }

  return (
    <div className="flex gap-2">
      {chiffres.map((chiffre, index) => (
        <input
          key={index}
          ref={(element) => {
            champs.current[index] = element
          }}
          value={chiffre}
          onChange={(evenement) => changer(index, evenement)}
          onKeyDown={(evenement) => toucheEnfoncee(index, evenement)}
          onPaste={coller}
          onFocus={(evenement) => evenement.target.select()}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          placeholder="•"
          aria-label={`Chiffre ${index + 1}`}
          className="min-h-14 min-w-0 flex-1 rounded-xl border border-[#94A3B8] bg-card text-center text-[22px] font-bold text-ink"
        />
      ))}
    </div>
  )
}
