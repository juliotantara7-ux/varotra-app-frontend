// src/features/stock/stockApi.ts
// ─────────────────────────────────────────────────────────────
// Couche API Stock : toutes les requêtes HTTP vers /api/stocks
// Utilise l'intercepteur Axios (gestion token JWT automatique)
// ─────────────────────────────────────────────────────────────

import { api } from "../interceptor/interceptor";

/**
 * Crée un nouveau produit en stock.
 * Envoie un FormData pour supporter l'upload d'image.
 * @route  POST /api/stocks
 * @access Admin uniquement
 */
export const apiCreateStock = async (formData: FormData) => {
  const response = await api.post("/stocks", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

/**
 * Récupère la liste complète des produits en stock.
 * @route  GET /api/stocks
 * @access Admin, Vendeur, Client
 */
export const apiListStocks = async () => {
  const response = await api.get("/stocks");
  return response.data;
};

/**
 * Supprime un produit par son identifiant.
 * @route  DELETE /api/stocks/:id
 * @access Admin uniquement
 * @param id - Identifiant du produit à supprimer
 */
export const apiDeleteStock = async (id: number) => {
  const response = await api.delete(`/stocks/${id}`);
  return response.data;
};

/**
 * Met à jour un produit existant.
 * Envoie un FormData pour permettre le remplacement de l'image.
 * @route  PUT /api/stocks/:id
 * @access Admin uniquement
 * @param id       - Identifiant du produit à modifier
 * @param formData - Données du formulaire (nom, prix, quantité, image)
 */
export const apiUpdateStock = async (id: number, formData: FormData) => {
  const response = await api.put(`/stocks/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

/**
 * Recherche des produits par nom (recherche partielle).
 * @route  GET /api/stocks/search?name=...
 * @access Admin, Vendeur, Client
 * @param name - Terme de recherche
 */
export const apiSearchStocks = async (name: string) => {
  const response = await api.get(`/stocks/search`, { params: { name } });
  return response.data;
};
