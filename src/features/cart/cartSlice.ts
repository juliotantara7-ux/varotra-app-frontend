// src/features/cart/cartSlice.ts
// ─────────────────────────────────────────────────────────────
// Slice Redux pour le panier d'achat.
// Gère les articles sélectionnés avant validation en vente.
// Ce slice est indépendant du stock — il stocke uniquement
// les infos nécessaires à l'affichage et au calcul du total.
// ─────────────────────────────────────────────────────────────

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// ─── Types ────────────────────────────────────────────────────

/** Représente un article dans le panier */
interface CartItem {
  id: number;          // identifiant du produit (= Stock.id)
  designation: string; // nom du produit affiché dans le panier
  quantity: number;    // quantité choisie par l'utilisateur
  priceU: number;      // prix unitaire en Ariary
  priceTotal: number;  // prix unitaire × quantité (calculé automatiquement)
}

/** Structure du state panier */
interface CartState {
  items: CartItem[]; // liste des articles dans le panier
}

// ─── State initial ────────────────────────────────────────────

const initialState: CartState = {
  items: [],
};

// ─── Slice ────────────────────────────────────────────────────

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    /**
     * Ajoute un produit au panier.
     * Si le produit existe déjà, sa quantité est cumulée
     * et le priceTotal est recalculé.
     */
    addToCart: (
      state,
      action: PayloadAction<{
        id: number;
        designation: string;
        quantity: number;
        priceU: number;
      }>
    ) => {
      const { id, designation, quantity, priceU } = action.payload;
      const existing = state.items.find((item) => item.id === id);

      if (existing) {
        // Produit déjà dans le panier → on incrémente la quantité
        existing.quantity += quantity;
        existing.priceTotal = existing.quantity * existing.priceU;
      } else {
        // Nouveau produit → on l'ajoute avec son total calculé
        state.items.push({
          id,
          designation,
          quantity,
          priceU,
          priceTotal: quantity * priceU,
        });
      }
    },

    /**
     * Retire un article du panier par son id.
     * @param action.payload - id du produit à supprimer
     */
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },

    /**
     * Vide entièrement le panier.
     * À appeler après confirmation d'une vente ou annulation.
     */
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
