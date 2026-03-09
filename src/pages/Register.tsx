// src/pages/Register.tsx
// À ajouter dans App.tsx : <Route path="/register" element={<Register />} />
// Accessible uniquement aux admins : <ProtectedRoute roles={["admin"]}><Register /></ProtectedRoute>

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

type Role = "admin" | "vendeur" | "client";

interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: Role;
}

const ROLES: { value: Role; label: string; icon: string; desc: string }[] = [
  { value: "client",  label: "Client",  icon: "🛒", desc: "Passe des commandes" },
  { value: "vendeur", label: "Vendeur", icon: "🏪", desc: "Gère les ventes"     },
  { value: "admin",   label: "Admin",   icon: "⚙️", desc: "Accès complet"       },
];

export default function Register() {
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.token);

  const [form, setForm] = useState<FormData>({
    username: "", email: "", password: "", confirmPassword: "", role: "client",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (form.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await axios.post(
        "http://localhost:3000/api/users",
        { username: form.username, email: form.email, password: form.password, role: form.role },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(true);
      setTimeout(() => navigate("/home"), 2000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || "Erreur lors de la création du compte.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background decoration */}
      <div style={styles.bgCircle1} />
      <div style={styles.bgCircle2} />
      <div style={styles.bgCircle3} />

      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoWrap}>
            <span style={styles.logoIcon}>✦</span>
          </div>
          <h1 style={styles.title}>Créer un compte</h1>
          <p style={styles.subtitle}>Nouveau membre de l'équipe</p>
        </div>

        {success ? (
          <div style={styles.successBox}>
            <span style={{ fontSize: 40 }}>✅</span>
            <p style={styles.successText}>Compte créé avec succès !</p>
            <p style={styles.successSub}>Redirection en cours…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Role selector */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Rôle</label>
              <div style={styles.roleGrid}>
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.value })}
                    style={{
                      ...styles.roleCard,
                      ...(form.role === r.value ? styles.roleCardActive : {}),
                    }}
                  >
                    <span style={styles.roleIcon}>{r.icon}</span>
                    <span style={styles.roleLabel}>{r.label}</span>
                    <span style={styles.roleDesc}>{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Username */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Nom d'utilisateur</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>👤</span>
                <input
                  name="username"
                  placeholder="ex: jean_dupont"
                  value={form.username}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            {/* Email */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Adresse e-mail</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>✉️</span>
                <input
                  name="email"
                  type="email"
                  placeholder="jean@exemple.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            {/* Passwords */}
            <div style={styles.row}>
              <div style={{ ...styles.fieldGroup, flex: 1 }}>
                <label style={styles.label}>Mot de passe</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>🔒</span>
                  <input
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
              <div style={{ ...styles.fieldGroup, flex: 1 }}>
                <label style={styles.label}>Confirmer</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>🔐</span>
                  <input
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
            </div>

            {/* Error */}
            {error && <div style={styles.errorBox}>⚠️ {error}</div>}

            {/* Submit */}
            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? (
                <span style={styles.spinner}>⏳ Création en cours…</span>
              ) : (
                "Créer le compte →"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ─── Styles ─── */
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'Georgia', serif",
  },
  bgCircle1: {
    position: "absolute", width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(120,80,255,0.15) 0%, transparent 70%)",
    top: -100, left: -100, pointerEvents: "none",
  },
  bgCircle2: {
    position: "absolute", width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(255,100,150,0.1) 0%, transparent 70%)",
    bottom: -80, right: -80, pointerEvents: "none",
  },
  bgCircle3: {
    position: "absolute", width: 200, height: 200, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(80,200,255,0.08) 0%, transparent 70%)",
    top: "40%", right: "20%", pointerEvents: "none",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 24,
    padding: "40px 48px",
    width: "100%",
    maxWidth: 580,
    boxShadow: "0 40px 80px rgba(0,0,0,0.4)",
    position: "relative",
    zIndex: 1,
  },
  header: { textAlign: "center", marginBottom: 32 },
  logoWrap: {
    width: 56, height: 56, borderRadius: "50%",
    background: "linear-gradient(135deg, #7c4dff, #e040fb)",
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    marginBottom: 16, boxShadow: "0 8px 24px rgba(124,77,255,0.4)",
  },
  logoIcon: { fontSize: 24, color: "#fff" },
  title: { margin: 0, fontSize: 28, fontWeight: 700, color: "#fff", letterSpacing: -0.5 },
  subtitle: { margin: "6px 0 0", color: "rgba(255,255,255,0.5)", fontSize: 14 },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", letterSpacing: 1, textTransform: "uppercase" },
  roleGrid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 },
  roleCard: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    padding: "14px 8px", borderRadius: 12, cursor: "pointer",
    background: "rgba(255,255,255,0.04)", border: "1.5px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.6)", transition: "all 0.2s",
  },
  roleCardActive: {
    background: "rgba(124,77,255,0.2)", border: "1.5px solid #7c4dff",
    color: "#fff", boxShadow: "0 0 16px rgba(124,77,255,0.3)",
  },
  roleIcon: { fontSize: 22 },
  roleLabel: { fontSize: 13, fontWeight: 700 },
  roleDesc: { fontSize: 10, opacity: 0.6, textAlign: "center" },
  row: { display: "flex", gap: 16 },
  inputWrap: {
    display: "flex", alignItems: "center", gap: 10,
    background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.1)",
    borderRadius: 12, padding: "0 16px", transition: "border 0.2s",
  },
  inputIcon: { fontSize: 16, flexShrink: 0 },
  input: {
    flex: 1, background: "transparent", border: "none", outline: "none",
    color: "#fff", fontSize: 14, padding: "14px 0",
    fontFamily: "'Georgia', serif",
  },
  errorBox: {
    background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.3)",
    borderRadius: 10, padding: "12px 16px", color: "#ff8a8a", fontSize: 14,
  },
  btn: {
    marginTop: 4, padding: "16px", borderRadius: 12, border: "none", cursor: "pointer",
    background: "linear-gradient(135deg, #7c4dff 0%, #e040fb 100%)",
    color: "#fff", fontSize: 15, fontWeight: 700, letterSpacing: 0.5,
    boxShadow: "0 8px 24px rgba(124,77,255,0.4)", transition: "opacity 0.2s",
  },
  spinner: { opacity: 0.8 },
  successBox: {
    textAlign: "center", padding: "40px 20px",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
  },
  successText: { fontSize: 22, fontWeight: 700, color: "#fff", margin: 0 },
  successSub: { color: "rgba(255,255,255,0.5)", margin: 0, fontSize: 14 },
};
