import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Placeholder from './components/Placeholder'
import RouteProtegee from './components/RouteProtegee'
import Accueil from './pages/Accueil'
import Connexion from './pages/Connexion'
import Inscription from './pages/Inscription'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Accueil />} />
          <Route path="/postes" element={<Placeholder titre="Trouver un poste" />} />
          <Route path="/statistiques" element={<Placeholder titre="Statistiques" />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/mentions-legales" element={<Placeholder titre="Mentions légales" />} />

          {/* Écrans qui demandent un compte */}
          <Route element={<RouteProtegee />}>
            <Route path="/declarer" element={<Placeholder titre="Déclarer un objet perdu" />} />
            <Route path="/mes-declarations" element={<Placeholder titre="Mes déclarations" />} />
            <Route path="/notifications" element={<Placeholder titre="Notifications" />} />
          </Route>

          <Route path="*" element={<Placeholder titre="Page introuvable" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}