// src/pages/Accueil.tsx
import { Link } from "react-router-dom";
import "../styles/dashboard.css";

export default function Dashboard() {
  return (
    <div className="home-container">
      <div className="home-overlay">
        <h1 className="home-title">Bienvenue sur notre boutique </h1>
        <p className="home-subtitle">
          Produits de toutes sortes, qualité garantie et livraison rapide ✨
        </p>
        <div className="home-buttons">
          <Link to="/register" className="btn-primary">Créer un compte</Link>
          <Link to="/login" className="btn-secondary">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
