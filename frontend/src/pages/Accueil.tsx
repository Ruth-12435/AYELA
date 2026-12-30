import { Link } from 'react-router-dom'

export default function Accueil() {
  return (
    <div className="mx-auto w-full max-w-md">
      <section className="relative overflow-hidden bg-navy px-5 pb-24 pt-6 text-white">
        <svg
          width="190"
          height="120"
          viewBox="0 0 190 120"
          aria-hidden="true"
          className="absolute bottom-[-2px] right-[-14px] opacity-95"
        >
          <circle cx="110" cy="70" r="62" fill="#1D4ED8" opacity=".55" />
          <circle cx="110" cy="70" r="40" fill="#2563EB" opacity=".6" />
          <path d="M110 112s26-22 26-44a26 26 0 0 0-52 0c0 22 26 44 26 44z" fill="#FACC15" />
          <circle cx="110" cy="68" r="10" fill="#1E3A8A" />
          <circle cx="52" cy="84" r="20" fill="none" stroke="#fff" strokeWidth="6" />
          <path d="M66 99l22 20" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        </svg>
        <h1 className="relative text-[28px] font-extrabold leading-tight">
          Retrouvez ce que vous avez perdu.
        </h1>
        <p className="relative mt-2.5 text-[15px] text-[#DBEAFE]">
          Les objets trouvés sont gardés dans les commissariats et les gendarmeries.
        </p>
      </section>

      <div className="relative z-10 -mt-8 space-y-4 px-5 pb-6">
        <section className="space-y-3 rounded-2xl bg-card p-5 shadow-lg">
          <h2 className="text-lg font-bold">J'ai perdu un objet</h2>
          <p className="text-muted">
            Déclarez-le : nous le recherchons parmi les objets déposés dans les postes.
          </p>
          <Link
            to="/declarer"
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-orange text-base font-bold text-white"
          >
            Déclarer un objet perdu
          </Link>
        </section>

        <section className="space-y-3 rounded-2xl bg-card p-5 shadow-lg">
          <h2 className="text-lg font-bold">J'ai trouvé un objet</h2>
          <p className="text-muted">
            Trouvez le poste le plus proche pour le déposer. Aucun compte n'est nécessaire.
          </p>
          <Link
            to="/postes"
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-blue bg-card text-base font-bold text-link"
          >
            Trouver un poste
          </Link>
        </section>

        <Link
          to="/statistiques"
          className="flex min-h-[56px] w-full items-center justify-between rounded-2xl border border-line bg-soft px-[18px] font-semibold text-link"
        >
          <span>Voir les statistiques publiques</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>

        <Link
          to="/mentions-legales"
          className="inline-block py-3 text-sm text-muted underline"
        >
          Mentions légales et confidentialité
        </Link>
      </div>
    </div>
  )
}