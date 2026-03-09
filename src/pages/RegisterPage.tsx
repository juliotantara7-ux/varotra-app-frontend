// src/pages/RegisterPage.tsx
import React, { useState } from "react";

import "../styles/RegisterPage.css";
import { api } from "../features/interceptor/interceptor";

type Role = "client" | "vendeur" | "admin";

const ROLES: { value: Role; label: string; icon: string; desc: string }[] = [
  { value: "client",  label: "Client",  icon: "🛒", desc: "Passe des commandes" },
  { value: "vendeur", label: "Vendeur", icon: "🏪", desc: "Gère les ventes"     },
  { value: "admin",   label: "Admin",   icon: "⚙️", desc: "Accès complet"       },
];

const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<Role>("client");
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setSuccessMessage("❌ Les mots de passe ne correspondent pas");
      autoCloseMessage();
      return;
    }

    try {
      setLoading(true);

      await api.post("/users", {
        username,
        email,
        password,
        role,
      });

      setSuccessMessage("✅ Compte créé avec succès !");
      autoCloseMessage();

      // reset form
      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setRole("client");
    } catch {
      setSuccessMessage("❌ Erreur lors de l'inscription");
      autoCloseMessage();
    } finally {
      setLoading(false);
    }
  };

  const autoCloseMessage = () => {
    setTimeout(() => setSuccessMessage(null), 5000); // 5 secondes
  };

  return (
    <div className="register-page">
      <h1>Créer un compte</h1>
      <p className="subtitle">Nouveau membre de l'équipe</p>

      {successMessage && (
        <div className="message-box">
          <p>{successMessage}</p>
        </div>
      )}

      <form className="register-form" onSubmit={handleSubmit}>
        <div className="roles-flex">
          {ROLES.map((r) => (
            <div
              key={r.value}
              className={`role-card ${role === r.value ? "selected" : ""}`}
              onClick={() => setRole(r.value)}
            >
              <span className="role-icon">{r.icon}</span>
              <div className="role-info">
                <span className="role-label">{r.label}</span>
                <span className="role-desc">{r.desc}</span>
              </div>
            </div>
          ))}
        </div>

        <label>Nom d'utilisateur</label>
        <input
          type="text"
          placeholder="ex: jean_dupont"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Adresse e-mail</label>
        <input
          type="email"
          placeholder="ex: jean@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Mot de passe</label>
        <input
          type="password"
          placeholder="********"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label>Confirmer le mot de passe</label>
        <input
          type="password"
          placeholder="********"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "⏳ Création..." : "Créer le compte →"}
        </button>
      </form>
    </div>
  );
};

export default RegisterPage;
