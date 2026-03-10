// ============================================================
// src/components/Layout.tsx
//
// Composant de mise en page GLOBAL de l'application.
// Il définit la structure commune à TOUTES les pages :
//
//   ┌─────────────────────────────┐
//   │          NAVBAR             │
//   ├──────────┬──────────────────┤
//   │          │                  │
//   │ SIDEBAR  │   CONTENU PAGE   │
//   │          │   (Outlet)       │
//   │          │                  │
//   ├──────────┴──────────────────┤
//   │          FOOTER             │
//   └─────────────────────────────┘
//
// Utilisé dans le routeur React (App.tsx ou router.tsx) :
//   <Route element={<Layout />}>
//     <Route path="/dashboard" element={<Dashboard />} />
//     <Route path="/stocks" element={<Stocks />} />
//   </Route>
// ============================================================

// useState = hook React pour gérer un état local dans un composant
// Ici : savoir si la sidebar est ouverte ou fermée
import { useState } from "react";

// Outlet = composant React Router qui affiche la page enfant active
// Ex: si on est sur /stocks → Outlet affiche <StockPage />
import { Outlet } from "react-router-dom";

// Import des composants enfants du layout
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

// Composant Layout (pas de props car c'est un wrapper global)
const Layout = () => {

  // État local : la sidebar est-elle ouverte ?
  // true = ouverte par défaut au chargement
  // isSidebarOpen = valeur actuelle
  // setIsSidebarOpen = fonction pour modifier la valeur
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    // Conteneur principal qui occupe toute la hauteur de la page
    <div className="layout-container">

      {/* NAVBAR en haut de page
          On lui passe :
          - isSidebarOpen : pour afficher ✖ ou ☰ selon l'état
          - toggleSidebar : fonction qui inverse l'état (true→false, false→true)
          !isSidebarOpen = inversion booléenne */}
      <Navbar
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Zone centrale : Sidebar + Contenu de la page côte à côte */}
      <div style={{ display: "flex", minHeight: "80vh" }}>
        {/* minHeight: "80vh" = au moins 80% de la hauteur de la fenêtre */}

        {/* SIDEBAR à gauche
            On lui passe isOpen pour qu'elle sache si elle doit être visible */}
        <Sidebar isOpen={isSidebarOpen} />

        {/* CONTENU PRINCIPAL à droite
            flex: 1 = prend tout l'espace restant après la sidebar */}
        <main style={{ padding: "20px", flex: 1 }}>
          {/* Outlet = ici s'affiche la page correspondant à l'URL actuelle
              Ex: /dashboard → <Dashboard />, /stocks → <StockPage /> */}
          <Outlet />
        </main>
      </div>

      {/* FOOTER en bas de page */}
      <Footer />
    </div>
  );
};

export default Layout;
