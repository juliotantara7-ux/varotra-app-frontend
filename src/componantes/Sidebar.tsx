// ============================================================
// src/components/Sidebar.tsx
//
// Composant de navigation latérale (menu de gauche)
//
// La sidebar peut être ouverte ou fermée via la prop "isOpen"
// contrôlée par Layout.tsx (le bouton ☰ dans la Navbar toggle cet état)
//
// Les liens de navigation sont définis dans un fichier de données séparé :
// src/data/SidbarData.ts → tableau d'objets { id, path, icon, label }
// Cette séparation des données et du rendu est une bonne pratique React
// ============================================================

// NavLink = composant de React Router similaire à <a href>
// Avantage sur <Link> : il ajoute automatiquement une classe CSS "active"
// quand l'URL correspond au lien → permet de styler le lien actif
import { NavLink } from "react-router-dom";

// CSS spécifique à la sidebar
import "../styles/sidebar.css";

// Import des données du menu (tableau de liens)
// Exemple de SidbarData : [
//   { id: 1, path: "/dashboard", icon: <HomeIcon />, label: "Accueil" },
//   { id: 2, path: "/stocks", icon: <InventoryIcon />, label: "Stocks" },
//   ...
// ]
import { SidbarData } from "../data/SidbarData";

// ============================================================
// TYPE DES PROPS (TypeScript)
// On utilise "type" au lieu de "interface" ici (les deux fonctionnent)
// ============================================================
type SidebarProps = {
  // isOpen = booléen qui contrôle si la sidebar est visible ou cachée
  // Passé depuis Layout.tsx via l'état isSidebarOpen
  isOpen: boolean;
};

// Composant Sidebar avec destructuration de la prop isOpen
const Sidebar = ({ isOpen }: SidebarProps) => {

  return (
    // <aside> = balise HTML sémantique pour un contenu secondaire/latéral
    // Classe CSS dynamique : "sidebar open" si isOpen=true, "sidebar closed" sinon
    // C'est le CSS qui gère l'affichage/masquage (width, transform, etc.)
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>

      {/* Liste des liens de navigation */}
      <ul>
        {/* On parcourt le tableau SidbarData et on crée un <li> pour chaque lien */}
        {SidbarData.map((item) => (
          // key = identifiant unique requis par React pour optimiser le rendu des listes
          <li key={item.id}>

            {/* NavLink = lien de navigation intelligent
                to={item.path} = URL de destination
                className = fonction qui reçoit { isActive } de React Router
                Si l'URL actuelle correspond à item.path → classe "active" ajoutée
                Sinon → chaîne vide (pas de classe supplémentaire) */}
            <NavLink
              to={item.path}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {/* Icône du lien (composant MUI Icons) */}
              <span className="icon">{item.icon}</span>

              {/* Label texte du lien (ex: "Dashboard", "Stocks"...) */}
              <span className="label">{item.label}</span>
            </NavLink>

          </li>
        ))}
      </ul>

    </aside>
  );
};

export default Sidebar;
