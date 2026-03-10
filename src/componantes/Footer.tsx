// ============================================================
// src/components/Footer.tsx
//
// Composant de pied de page affiché sur toutes les pages
// (inclus dans Layout.tsx qui entoure toute l'application)
//
// Contient :
//   - Le nom/logo de la marque
//   - Des liens de navigation rapide
//   - Les informations de contact
//   - Les icônes des réseaux sociaux (MUI Icons)
// ============================================================

// Import du CSS dédié au footer
import "../styles/footer.css";

// Import des icônes Material UI (MUI Icons)
// Ces composants affichent des icônes SVG optimisées
// Chaque icône est importée individuellement pour optimiser le bundle
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

// Composant Footer sans props (ne reçoit rien du parent)
export default function Footer() {
  return (
    // <footer> = balise HTML sémantique pour le pied de page
    // className = équivalent de "class" en HTML (mot réservé en JS)
    <footer className="footer">

      {/* Conteneur principal avec les 3 colonnes */}
      <div className="footer-container">

        {/* ---- COLONNE 1 : Marque / Logo ---- */}
        <div className="footer-brand">
          {/* Le "208" est mis en évidence avec une couleur différente via CSS */}
          <h3>Vanilla <span className="highlight">208</span></h3>
          <p>Votre confort, notre priorité.</p>
        </div>

        {/* ---- COLONNE 2 : Liens de navigation rapide ---- */}
        <div className="footer-links">
          <h4>Liens utiles</h4>
          <ul>
            {/* Liens internes vers des pages de l'application */}
            <li><a href="/about">À propos</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/terms">Conditions</a></li>
          </ul>
        </div>

        {/* ---- COLONNE 3 : Coordonnées + Réseaux sociaux ---- */}
        <div className="footer-contact">
          <h4>Contact</h4>
          <p>Email : support@vanilla208.com</p>
          <p>Tél : +261 32 27 68 279</p>
          <p>Adresse : Toamasina, Madagascar</p>

          {/* Icônes cliquables des réseaux sociaux */}
          <div className="social-icons">

            {/* target="_blank" = ouvre dans un nouvel onglet */}
            {/* rel="noopener noreferrer" = sécurité : empêche la page cible
                d'accéder à window.opener (protection contre les attaques) */}
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <FacebookIcon /> {/* Icône SVG Facebook de MUI */}
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <InstagramIcon />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <LinkedInIcon />
            </a>
          </div>
        </div>
      </div>

      {/* ---- Barre de copyright en bas de page ---- */}
      <div className="footer-bottom">
        {/*
          new Date().getFullYear() = retourne l'année actuelle (ex: 2025)
          Ainsi le copyright se met à jour automatiquement chaque année
          &copy; = symbole © en HTML
        */}
        <p>&copy; {new Date().getFullYear()} Vanilla 208. Tous droits réservés.</p>
      </div>

    </footer>
  );
}
