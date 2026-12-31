import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import LayoutPersonnel from './components/LayoutPersonnel'
import RouteProtegee from './components/RouteProtegee'
import RouteRole from './components/RouteRole'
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
import ComptesAgents from './pages/admin/ComptesAgents'
import PostesAdmin from './pages/admin/PostesAdmin'
import RemisesContestees from './pages/admin/RemisesContestees'
import DetailObjet from './pages/agent/DetailObjet'
import EnregistrerObjet from './pages/agent/EnregistrerObjet'
import Remise from './pages/agent/Remise'
import TableauDeBord from './pages/agent/TableauDeBord'
import ConnexionPersonnel from './pages/personnel/ConnexionPersonnel'
import MonCompte from './pages/personnel/MonCompte'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Espace du personnel : une seule application, mais d'autres écrans et un autre cadre */}
        <Route path="/personnel" element={<ConnexionPersonnel />} />
        <Route element={<RouteRole />}>
          <Route element={<LayoutPersonnel />}>
            <Route path="/personnel/mot-de-passe" element={<MonCompte />} />

            <Route element={<RouteRole role="AGENT" />}>
              <Route path="/agent" element={<TableauDeBord />} />
              <Route path="/agent/objets/nouveau" element={<EnregistrerObjet />} />
              <Route path="/agent/objets/:idObjet" element={<DetailObjet />} />
              <Route path="/agent/remise" element={<Remise />} />
            </Route>

            <Route element={<RouteRole role="ADMIN" />}>
              <Route path="/admin" element={<Navigate to="/admin/agents" replace />} />
              <Route path="/admin/agents" element={<ComptesAgents />} />
              <Route path="/admin/postes" element={<PostesAdmin />} />
              <Route path="/admin/remises-contestees" element={<RemisesContestees />} />
            </Route>
          </Route>
        </Route>

        {/* Espace citoyen */}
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
