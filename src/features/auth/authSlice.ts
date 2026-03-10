// ============================================================
// src/features/auth/authSlice.ts
//
// CE FICHIER gère l'état d'authentification dans Redux.
//
// QU'EST-CE QU'UN SLICE REDUX ?
// Un slice = un morceau du store Redux dédié à une fonctionnalité
// Il contient : l'état initial, les reducers (modifications), et
// les extraReducers (réponses aux actions asynchrones/thunks)
//
// FLUX COMPLET :
//   1. Composant appelle dispatch(loginUser({ email, password }))
//   2. Le thunk loginUser appelle l'API
//   3. Selon le résultat (pending/fulfilled/rejected) → l'état change
//   4. Les composants qui lisent l'état se re-rendent automatiquement
// ============================================================

import {
  createSlice,          // Crée un slice Redux (état + reducers groupés)
  createAsyncThunk,     // Crée une action asynchrone (appel API)
  type PayloadAction,   // Type TypeScript pour les actions avec données
} from "@reduxjs/toolkit";

// jwtDecode = décode le payload d'un token JWT (sans vérifier la signature)
// Permet d'extraire role, username, exp depuis le token côté frontend
import { jwtDecode } from "jwt-decode";

// AxiosError = type TypeScript pour les erreurs HTTP axios
// Permet d'accéder à error.response.data (message d'erreur du backend)
import { AxiosError } from "axios";

// Fonctions d'appel API définies dans authApi.ts
import { apiLogin, apiLogout } from "./authAPI";

// ============================================================
// TYPES TYPESCRIPT
// Définit la forme exacte des données attendues
// ============================================================

// Structure du payload décodé depuis le JWT
// Ces champs sont ceux mis dans le token lors du jwt.sign() côté backend
interface JwtPayload {
  exp: number;       // Date d'expiration en secondes Unix (ex: 1749123456)
  role: string;      // Rôle de l'utilisateur : "admin", "vendeur", "client"
  username: string;  // Nom d'affichage
  id: string;        // ID de l'utilisateur en BDD
}

// Structure de l'état auth dans le store Redux
interface AuthState {
  token: string | null;      // Le JWT (null si non connecté)
  role: string | null;       // Rôle de l'utilisateur connecté
  username: string | null;   // Nom de l'utilisateur connecté
  expiresAt: number | null;  // Timestamp d'expiration en millisecondes
  loading: boolean;          // true pendant l'appel API de login
  error: string | null;      // Message d'erreur si le login échoue
}

// Données envoyées lors du login (depuis le formulaire)
interface LoginCredentials {
  email: string;
  password: string;
}

// Structure de la réponse d'erreur du backend
interface LoginErrorResponse {
  message: string;
}

// ============================================================
// ÉTAT INITIAL
// L'état au démarrage de l'application (avant toute connexion)
// ============================================================
const initialState: AuthState = {
  token: null,
  role: null,
  username: null,
  expiresAt: null,
  loading: false,
  error: null,
};

// ============================================================
// THUNK : loginUser
// createAsyncThunk = crée une action asynchrone Redux
//
// Syntaxe : createAsyncThunk<TypeRetour, TypeArgument, TypeOptions>
//   - TypeRetour = ce que retourne la fonction en cas de succès
//   - TypeArgument = les données passées à dispatch(loginUser(...))
//   - { rejectValue: string } = type du message d'erreur
// ============================================================
export const loginUser = createAsyncThunk<
  { token: string; role: string; username: string; expiresAt: number },
  LoginCredentials,
  { rejectValue: string }
>("auth/loginUser", async (credentials, { rejectWithValue }) => {
  try {
    // Appel à l'API de login (authApi.ts)
    const token = await apiLogin(credentials.email, credentials.password);

    // On décode le JWT pour extraire les informations embarquées
    // jwtDecode<JwtPayload>(token) = décode et type le payload
    // ⚠️ Ne vérifie PAS la signature (c'est fait côté serveur)
    const decoded = jwtDecode<JwtPayload>(token);

    // decoded.exp est en secondes → on le convertit en millisecondes
    // pour pouvoir le comparer avec Date.now() (qui est en ms)
    const expiresAt = decoded.exp * 1000;

    // On persiste les données dans localStorage pour survivre au rechargement
    // Sans ça, un F5 déconnecte l'utilisateur car Redux est en mémoire
    localStorage.setItem("token", token);
    localStorage.setItem("role", decoded.role);
    localStorage.setItem("username", decoded.username);
    localStorage.setItem("expiresAt", expiresAt.toString());

    // On retourne les données → elles seront disponibles dans action.payload
    // du case loginUser.fulfilled dans extraReducers
    return {
      token,
      role: decoded.role,
      username: decoded.username,
      expiresAt,
    };

  } catch (error) {
    // On caste l'erreur au type AxiosError pour accéder à error.response
    const axiosError = error as AxiosError<LoginErrorResponse>;

    // rejectWithValue() = retourne une valeur d'erreur personnalisée
    // Sans ça, le message d'erreur serait générique
    // || "Erreur de connexion" = valeur par défaut si pas de message backend
    return rejectWithValue(
      axiosError.response?.data.message || "Erreur de connexion"
    );
  }
});

// ============================================================
// THUNK : logoutUser
// Beaucoup plus simple : on appelle apiLogout() (no-op) et on vide localStorage
// ============================================================
export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  await apiLogout();          // Ne fait rien (Promise.resolve())
  localStorage.clear();       // Supprime token, role, username, expiresAt
  // Le reste (mise à null de l'état Redux) est fait dans extraReducers
});

// ============================================================
// SLICE
// createSlice regroupe : nom, état initial, reducers synchrones,
// et extraReducers (réponses aux thunks asynchrones)
// ============================================================
const authSlice = createSlice({
  name: "auth",        // Préfixe des actions : "auth/loadToken", etc.
  initialState,

  // reducers = actions SYNCHRONES (pas d'appel API)
  reducers: {

    // loadToken = restaure la session depuis localStorage au démarrage
    // Appelé dans App.tsx via dispatch(loadToken()) au montage
    loadToken: (state) => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      const username = localStorage.getItem("username");
      const expiresAt = localStorage.getItem("expiresAt");

      // On restaure l'état SEULEMENT si le token existe ET n'est pas expiré
      // Date.now() = timestamp actuel en ms
      // Number(expiresAt) = conversion string → nombre
      if (token && expiresAt && Date.now() < Number(expiresAt)) {
        state.token = token;
        state.role = role;
        state.username = username;
        state.expiresAt = Number(expiresAt);
      }
      // Si le token est expiré → l'état reste null (utilisateur non connecté)
    },
  },

  // extraReducers = réponses aux actions asynchrones (thunks)
  // builder = API pour ajouter des cas
  extraReducers: (builder) => {
    builder

      // ── LOGIN ──────────────────────────────────────────────

      // pending = la requête est en cours (afficher un spinner)
      .addCase(loginUser.pending, (state) => {
        state.loading = true;   // Active le spinner de chargement
        state.error = null;     // Réinitialise l'erreur précédente
      })

      // fulfilled = la requête a réussi
      // action.payload = ce que le thunk a retourné ({ token, role, ... })
      .addCase(
        loginUser.fulfilled,
        (
          state,
          action: PayloadAction<{
            token: string;
            role: string;
            username: string;
            expiresAt: number;
          }>
        ) => {
          state.loading = false;                      // Désactive le spinner
          state.token = action.payload.token;
          state.role = action.payload.role;
          state.username = action.payload.username;
          state.expiresAt = action.payload.expiresAt;
        }
      )

      // rejected = la requête a échoué (mauvais mdp, réseau, etc.)
      // action.payload = la valeur passée à rejectWithValue()
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        // ?? "Erreur inconnue" = valeur par défaut si payload est undefined
        state.error = action.payload ?? "Erreur inconnue";
      })

      // ── LOGOUT ─────────────────────────────────────────────

      // fulfilled = localStorage a été vidé → on remet tout à null
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.role = null;
        state.username = null;
        state.expiresAt = null;
      });
  },
});

// Export de l'action synchrone loadToken
export const { loadToken } = authSlice.actions;

// Export du reducer pour l'enregistrer dans le store (store.ts)
export default authSlice.reducer;
