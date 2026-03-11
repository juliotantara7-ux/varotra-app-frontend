// ============================================================
// src/features/auth/authApi.ts
//
// CE FICHIER gère les appels HTTP liés à l'authentification.
//
// POURQUOI UN FICHIER SÉPARÉ POUR LES APPELS API ?
// Bonne pratique : séparer la logique d'appel réseau (authApi.ts)
// de la logique d'état Redux (authSlice.ts).
// Si l'URL du backend change → on modifie seulement ce fichier.
// ============================================================

// axios = bibliothèque HTTP pour faire des requêtes vers le backend
// AxiosInstance = type TypeScript pour une instance axios configurée
import axios, { type AxiosInstance } from "axios";

// On crée une instance axios SPÉCIFIQUE à l'authentification
// axios.create() = crée une instance avec une configuration de base
// Avantage : toutes les requêtes de ce fichier auront automatiquement
// la bonne baseURL sans avoir à la répéter à chaque appel
const apiAuth: AxiosInstance = axios.create({
   baseURL: `${import.meta.env.VITE_API_URL}/auth`,
  // Toutes les requêtes seront préfixées par cette URL
  // Ex: apiAuth.post("/login") → POST http://localhost:3000/api/auth/login
});



// ============================================================
// FONCTION LOGIN
// Envoie les identifiants au backend et retourne le token JWT
//
// Promise<string> = cette fonction est asynchrone et retourne
// une promesse qui se résout en string (le token JWT)
// ============================================================
export const apiLogin = async (email: string, password: string): Promise<string> => {

  // POST /api/auth/login avec { email, password } dans le body
  // axios transforme automatiquement l'objet en JSON
  const response = await apiAuth.post("/login", { email, password });

  // On retourne uniquement le token depuis la réponse
  // response.data = le JSON retourné par le backend : { token: "eyJhb..." }
  // response.data.token = la chaîne JWT uniquement
  return response.data.token;
};

// ============================================================
// FONCTION LOGOUT
// La déconnexion est gérée CÔTÉ FRONT uniquement :
// on supprime le token du localStorage (dans authSlice.ts)
// Le backend n'a pas de route logout car JWT est stateless
// (le serveur ne garde pas de session)
//
// Promise.resolve() = retourne une promesse déjà résolue (vide)
// Permet de garder une interface uniforme async/await
// ============================================================
export const apiLogout = async (): Promise<void> => {
  return Promise.resolve();
};
