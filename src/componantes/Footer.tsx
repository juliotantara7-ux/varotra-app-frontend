// src/components/Footer.tsx
import "../styles/footer.css";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Logo / Nom */}
        <div className="footer-brand">
          <h3>Vanilla <span className="highlight">208</span></h3>
          <p>Votre confort, notre priorité.</p>
        </div>

        {/* Liens rapides */}
        <div className="footer-links">
          <h4>Liens utiles</h4>
          <ul>
            <li><a href="/about">À propos</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/terms">Conditions</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-contact">
          <h4>Contact</h4>
          <p>Email : support@vanilla208.com</p>
          <p>Tél : +261 32 27 68 279</p>
          <p>Adresse : Toamasina, Madagascar</p>

          {/* Réseaux sociaux */}
          <div className="social-icons">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <FacebookIcon />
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

      {/* Bas de page */}
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Vanilla 208. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
