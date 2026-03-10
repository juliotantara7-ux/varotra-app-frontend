// src/features/vente/venteSlice.ts
// ─────────────────────────────────────────────────────────────
// Slice Redux pour la gestion des ventes.
// Gère : création d'une vente, récupération de l'historique.
// ─────────────────────────────────────────────────────────────

import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { createVenteApi, fetchVentesApi } from "./venteApi";

// ─── Types ────────────────────────────────────────────────────

/** Représente une vente enregistrée en base */
export interface Vente {
  id: number;
  userId: number;    // identifiant du vendeur ayant effectué la vente
  totalPrice: number; // montant total de la vente en Ariary
  date: string;      // date ISO de la vente
}

/** Structure du state ventes */
interface VenteState {
  items: Vente[];        // historique des ventes chargées
  loading: boolean;      // vrai pendant un appel API en cours
  error: string | null;  // dernière erreur
}

// ─── State initial ────────────────────────────────────────────

const initialState: VenteState = {
  items: [],
  loading: false,
  error: null,
};

// ─── Thunks asynchrones ───────────────────────────────────────

/**
 * Crée une vente à partir des produits du panier.
 * @param products - Tableau { stockId, quantity } issu du panier
 * @returns { vente, totalPrice }
 */
export const createVente = createAsyncThunk<
  { vente: Vente; totalPrice: number },   // type retourné en cas de succès
  { stockId: number; quantity: number }[], // type du paramètre d'entrée
  { rejectValue: string }                  // type du rejectWithValue
>("ventes/create", async (products, { rejectWithValue }) => {
  try {
    return await createVenteApi(products);
  } catch {
    return rejectWithValue("Erreur lors de la création de la vente");
  }
});

/**
 * Charge l'historique des ventes depuis l'API.
 * @returns Tableau de Vente[]
 */
export const fetchVentes = createAsyncThunk<
  Vente[],
  void,
  { rejectValue: string }
>("ventes/list", async (_, { rejectWithValue }) => {
  try {
    return await fetchVentesApi();
  } catch {
    return rejectWithValue("Erreur lors de la récupération des ventes");
  }
});

// ─── Slice ────────────────────────────────────────────────────

const venteSlice = createSlice({
  name: "ventes",
  initialState,
  reducers: {
    // Aucune action synchrone pour l'instant.
    // Les mutations se font uniquement via les thunks.
  },
  extraReducers: (builder) => {
    builder
      // ── createVente ──
      .addCase(createVente.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        createVente.fulfilled,
        (state, action: PayloadAction<{ vente: Vente; totalPrice: number }>) => {
          state.loading = false;
          // Ajoute la vente créée à l'historique local sans recharger l'API
          state.items.push(action.payload.vente);
        }
      )
      .addCase(createVente.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Erreur inconnue";
      })

      // ── fetchVentes ──
      .addCase(fetchVentes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchVentes.fulfilled,
        (state, action: PayloadAction<Vente[]>) => {
          state.loading = false;
          // Remplace entièrement la liste par les données fraîches du serveur
          state.items = action.payload;
        }
      )
      .addCase(fetchVentes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Erreur inconnue";
      });
  },
});

export default venteSlice.reducer;
