// src/pages/AdminDashboardPage.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboardPage.css";

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="admin-dashboard">
      <h1 className="dashboard-title">Tableau de Bord Admin</h1>
      <p className="dashboard-subtitle">Bienvenue, gérez votre plateforme en toute simplicité</p>

      <div className="dashboard-grid">
        <div className="dashboard-card" onClick={() => navigate("/admin/creation")}>
          <span className="card-icon">📦</span>
          <h3>Manager Produits</h3>
          <p>Ajouter, modifier et supprimer vos produits</p>
        </div>

        <div className="dashboard-card" onClick={() => navigate("/users")}>
          <span className="card-icon">👥</span>
          <h3>Manager Comptes</h3>
          <p>Gérer les utilisateurs et leurs rôles</p>
        </div>

        <div className="dashboard-card" onClick={() => navigate("/sales")}>
          <span className="card-icon">💰</span>
          <h3>Ventes</h3>
          <p>Suivre et gérer les ventes en cours</p>
        </div>

        <div className="dashboard-card" onClick={() => navigate("/history")}>
          <span className="card-icon">📜</span>
          <h3>Historique</h3>
          <p>Consulter l’historique des commandes et ventes</p>
        </div>
           
        <div className="dashboard-card" onClick={() => navigate("/admin/managaproduit")}>
          <span className="card-icon">📦</span>
          <h3>Manager Produits</h3>
          <p> modifier et supprimer vos produits</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
