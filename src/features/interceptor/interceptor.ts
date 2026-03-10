// ============================================================
// src/features/interceptor/interceptor.ts
//
// INSTANCE AXIOS GLOBALE avec intercepteurs
//
// QU'EST-CE QU'UN INTERCEPTEUR AXIOS ?
// Un intercepteur = une fonction qui s'exécute automatiquement
// AVANT chaque requête (request interceptor) ou
// APRÈS chaque réponse (response interceptor)
//
// AVANTAGES :
//   ✅ Plus besoin d'ajouter le token manuellement à chaque requête
//   ✅ Gestion centralisée des erreurs 401 (token expiré)
//   ✅ Logs automatiques pour le débogage
//
// UTILISATION :
//   import { api } from "../interceptor/interceptor"
//   api.get("/stocks")      → ajoute automatiquement le token
//   api.post("/ventes", {}) → idem
// ============================================================

import axios from "axios";

// ============================================================
// CONFIGURATION DE BASE
//
// import.meta.env.VITE_API_URL = variable d'environnement Vite
// Définie dans le fichier .env : VITE_API_URL=http://prod-server.com/api
// En développement, si non définie → fallback sur localhost
// ============================================================
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Création de l'instance axios partagée dans toute l'application
// axios.create() = instance avec configuration personnalisée
export const api = axios.create({
  baseURL: API_BASE_URL,    // Toutes les requêtes seront préfixées par cette URL
  withCredentials: false,   // false = pas d'envoi de cookies cross-origin
                            // true serait nécessaire pour les sessions/cookies
});

// ============================================================
// INTERCEPTEUR DE REQUÊTES (avant l'envoi)
// S'exécute automatiquement avant CHAQUE requête faite avec "api"
// ============================================================
api.interceptors.request.use(

  // Fonction exécutée si tout va bien (modifie la config de la requête)
  (config) => {

    // On récupère le token JWT depuis le localStorage
    // localStorage.getItem() retourne null si le token n'existe pas
    const token = localStorage.getItem("token");

    // Si un token existe → on l'ajoute au header Authorization
    // Format JWT : "Bearer eyJhbGciOiJIUzI1NiJ9..."
    // Le backend (auth.middleware.js) lira ce header pour authentifier la requête
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Si pas de token → la requête part sans header Authorization
    // Le middleware du backend retournera 401

    // On retourne la config modifiée pour que la requête puisse partir
    return config;
  },

  // Fonction exécutée en cas d'erreur AVANT l'envoi (rare)
  (error) => {
    // Promise.reject(error) = on propage l'erreur pour que le .catch() l'attrape
    return Promise.reject(error);
  }
);

// ============================================================
// INTERCEPTEUR DE RÉPONSES (après la réception)
// S'exécute automatiquement après CHAQUE réponse reçue
// ============================================================
api.interceptors.response.use(

  // Cas succès (status 2xx) : on laisse passer la réponse sans modification
  (response) => response,

  // Cas erreur (status 4xx, 5xx) : on analyse et gère l'erreur
  (error) => {

    // ── GESTION 401 : Token expiré ou invalide ──────────────
    // error.response?.status = code HTTP de la réponse (? = optionnel si pas de réponse)
    if (error.response?.status === 401) {
      console.warn("Token expiré ou invalide");

      // On supprime le token invalide du localStorage
      localStorage.removeItem("token");

      // Redirection forcée vers la page de login
      // window.location.href = rechargement complet de la page (pas React Router)
      // Avantage : réinitialise complètement l'app (état Redux, etc.)
      window.location.href = "/login";
    }

    // ── GESTION 404 : Route introuvable ────────────────────
    // Utile en développement pour repérer les erreurs de routes API
    if (error.response?.status === 404) {
      // error.config?.url = l'URL de la requête qui a échoué
      console.error("Route non trouvée :", error.config?.url);
    }

    // Dans tous les cas d'erreur, on propage l'erreur vers le .catch() ou
    // le rejectWithValue() du thunk Redux qui a fait l'appel
    return Promise.reject(error);
  }
);
