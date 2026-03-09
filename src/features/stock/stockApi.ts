// src/features/stock/stockApi.ts
import { api } from "../interceptor/interceptor";

// ✅ Créer un produit (admin uniquement)
export const apiCreateStock = async (formData: FormData) => {
  const response = await api.post("/stocks", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// ✅ Lister les produits (tous rôles)
export const apiListStocks = async () => {
  const response = await api.get("/stocks");
  return response.data;
};

// ✅ Supprimer un produit (admin uniquement)
export const apiDeleteStock = async (id: number) => {
  const response = await api.delete(`/stocks/${id}`);
  return response.data;
};

// ✅ Modifier un produit (admin uniquement)
export const apiUpdateStock = async (id: number, formData: FormData) => {
  const response = await api.put(`/stocks/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// ✅ Rechercher un produit par nom (backend /stocks/search?name=...)
export const apiSearchStocks = async (name: string) => {
  const response = await api.get(`/stocks/search`, { params: { name } });
  return response.data;
};
