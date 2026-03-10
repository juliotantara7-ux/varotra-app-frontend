// src/features/vente/venteApi.ts
// ─────────────────────────────────────────────────────────────
// Couche API Vente : requêtes HTTP vers /api/ventes
// Utilise l'intercepteur Axios (gestion token JWT automatique)
// ─────────────────────────────────────────────────────────────

import { api } from "../interceptor/interceptor";

/**
 * Crée une nouvelle vente avec la liste des produits vendus.
 * Le backend calcule automatiquement le totalPrice et décrémente les stocks.
 * @route  POST /api/ventes
 * @access Vendeur uniquement
 * @param products - Liste des produits : { stockId, quantity }[]
 * @returns { vente, totalPrice } — la vente créée et le total calculé
 */
export const createVenteApi = async (
  products: { stockId: number; quantity: number }[]
) => {
  const response = await api.post("/ventes", { products });
  return response.data; // { vente, totalPrice }
};

/**
 * Récupère l'historique de toutes les ventes.
 * @route  GET /api/ventes
 * @access Admin, Vendeur
 * @returns Tableau de ventes avec leurs détails
 */
export const fetchVentesApi = async () => {
  const response = await api.get("/ventes");
  return response.data; // tableau de ventes
};
