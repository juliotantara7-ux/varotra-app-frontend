// src/features/stock/stockSlice.ts
// ─────────────────────────────────────────────────────────────
// Slice Redux pour la gestion des stocks et du panier local.
// Gère : liste produits, recherche, CRUD, et panier d'achat.
// ─────────────────────────────────────────────────────────────

import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import {
  apiCreateStock,
  apiListStocks,
  apiDeleteStock,
  apiUpdateStock,
  apiSearchStocks,
} from "./stockApi";

// ─── Types ────────────────────────────────────────────────────

/** Représente un produit en stock */
export interface Stock {
  id: number;
  productName: string;
  quantity: number;   // stock disponible
  price: number;      // prix unitaire en Ariary
  imageUrl?: string;  // chemin relatif de l'image (optionnel)
  date: string;       // date d'ajout au stock
}

/** Représente une ligne du panier local (avant validation de vente) */
export interface CartItem {
  stock: Stock; // produit complet pour affichage
  qty: number;  // quantité sélectionnée par l'utilisateur
}

/** Structure complète du state stocks */
interface StockState {
  items: Stock[];             // tous les produits du catalogue
  searchResults: Stock[] | null; // résultats de recherche (null = pas de recherche active)
  cart: CartItem[];           // panier local (non persisté)
  loading: boolean;           // chargement de la liste principale
  searchLoading: boolean;     // chargement spécifique à la recherche
  error: string | null;       // dernière erreur
  successMessage: string | null; // message de confirmation après action CRUD
}

// ─── State initial ────────────────────────────────────────────

const initialState: StockState = {
  items: [],
  searchResults: null,
  cart: [],
  loading: false,
  searchLoading: false,
  error: null,
  successMessage: null,
};

// ─── Thunks asynchrones ───────────────────────────────────────

/** Charge tous les produits depuis l'API */
export const fetchStocks = createAsyncThunk("stocks/fetch", async () => {
  return await apiListStocks();
});

/** Crée un nouveau produit (admin) */
export const createStock = createAsyncThunk(
  "stocks/create",
  async (formData: FormData) => {
    return await apiCreateStock(formData);
  }
);

/** Supprime un produit par son id (admin) */
export const deleteStock = createAsyncThunk(
  "stocks/delete",
  async (id: number) => {
    return await apiDeleteStock(id);
  }
);

/** Modifie un produit existant (admin) */
export const updateStock = createAsyncThunk(
  "stocks/update",
  async ({ id, formData }: { id: number; formData: FormData }) => {
    return await apiUpdateStock(id, formData);
  }
);

/** Recherche des produits par nom */
export const searchStocks = createAsyncThunk(
  "stocks/search",
  async (name: string) => {
    return await apiSearchStocks(name);
  }
);

// ─── Slice ────────────────────────────────────────────────────

const stockSlice = createSlice({
  name: "stocks",
  initialState,
  reducers: {
    // ── Messages ──

    /** Réinitialise les messages d'erreur et de succès */
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },

    /** Réinitialise les résultats de recherche (retour à la liste complète) */
    clearSearch: (state) => {
      state.searchResults = null;
    },

    // ── Gestion du panier local ──

    /**
     * Ajoute un produit au panier ou incrémente sa quantité.
     * Respecte le stock disponible (ne dépasse jamais stock.quantity).
     */
    addToCart: (state, action: PayloadAction<{ stock: Stock; qty: number }>) => {
      const { stock, qty } = action.payload;
      const existing = state.cart.find((c) => c.stock.id === stock.id);
      if (existing) {
        // Cumul de quantité, plafonné au stock disponible
        existing.qty = Math.min(existing.qty + qty, stock.quantity);
      } else {
        // Nouveau produit dans le panier
        state.cart.push({ stock, qty: Math.min(qty, stock.quantity) });
      }
    },

    /**
     * Retire un produit du panier par son id.
     * @param action.payload - id du produit à retirer
     */
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.cart = state.cart.filter((c) => c.stock.id !== action.payload);
    },

    /**
     * Met à jour la quantité d'un produit dans le panier.
     * La quantité est forcément entre 1 et le stock disponible.
     */
    updateCartQty: (state, action: PayloadAction<{ id: number; qty: number }>) => {
      const item = state.cart.find((c) => c.stock.id === action.payload.id);
      if (item) {
        item.qty = Math.min(Math.max(1, action.payload.qty), item.stock.quantity);
      }
    },

    /** Vide entièrement le panier (ex: après validation de vente) */
    clearCart: (state) => {
      state.cart = [];
    },
  },

  extraReducers: (builder) => {
    builder
      // ── fetchStocks ──
      .addCase(fetchStocks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStocks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchStocks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Erreur lors du chargement";
      })

      // ── createStock ──
      .addCase(createStock.fulfilled, (state, action) => {
        // Insère le nouveau produit en tête de liste pour visibilité immédiate
        state.items.unshift(action.payload);
        state.successMessage = "✅ Produit ajouté avec succès";
      })

      // ── deleteStock ──
      .addCase(deleteStock.fulfilled, (state, action) => {
        // Retire le produit de la liste locale sans recharger depuis l'API
        state.items = state.items.filter((item) => item.id !== action.meta.arg);
        state.successMessage = "✅ Produit supprimé avec succès";
      })

      // ── updateStock ──
      .addCase(updateStock.fulfilled, (state, action) => {
        // Remplace l'ancienne version du produit par la version mise à jour
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        state.successMessage = "✅ Produit modifié avec succès";
      })

      // ── searchStocks ──
      .addCase(searchStocks.pending, (state) => {
        state.searchLoading = true;
      })
      .addCase(searchStocks.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchStocks.rejected, (state) => {
        state.searchLoading = false;
        state.searchResults = []; // tableau vide = recherche sans résultat
      });
  },
});

export const {
  clearMessages,
  clearSearch,
  addToCart,
  removeFromCart,
  updateCartQty,
  clearCart,
} = stockSlice.actions;

export default stockSlice.reducer;
