import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RouteProtegee from './components/RouteProtegee'
import Accueil from './pages/Accueil'
import ConfirmationRemise from './pages/ConfirmationRemise'
import Connexion from './pages/Connexion'
import Declarer from './pages/Declarer'
import DeclarationEnregistree from './pages/DeclarationEnregistree'
import Inscription from './pages/Inscription'
import Introuvable from './pages/Introuvable'
import Itineraire from './pages/Itineraire'
import MentionsLegales from './pages/MentionsLegales'
import MesDeclarations from './pages/MesDeclarations'
import Notifications from './pages/Notifications'
import Parametres from './pages/Parametres'
import Postes from './pages/Postes'
import PostesCorrespondants from './pages/PostesCorrespondants'
import Statistiques from './pages/Statistiques'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Écrans ouverts à tous */}
          <Route path="/" element={<Accueil />} />
          <Route path="/postes" element={<Postes />} />
          <Route path="/postes/:idPoste" element={<Itineraire />} />
          <Route path="/statistiques" element={<Statistiques />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/mentions-legales" element={<MentionsLegales />} />

          {/* Écrans qui demandent un compte */}
          <Route element={<RouteProtegee />}>
            <Route path="/declarer" element={<Declarer />} />
            <Route path="/declaration-enregistree" element={<DeclarationEnregistree />} />
            <Route path="/mes-declarations" element={<MesDeclarations />} />
            <Route path="/mes-declarations/:idDeclaration/postes" element={<PostesCorrespondants />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/parametres" element={<Parametres />} />
            <Route path="/remises/:idRemise" element={<ConfirmationRemise />} />
          </Route>

          <Route path="*" element={<Introuvable />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
