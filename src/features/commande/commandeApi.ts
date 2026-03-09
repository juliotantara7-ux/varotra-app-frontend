// src/features/commande/commandeApi.ts
import { api } from "../interceptor/interceptor";

export interface CommandeItem {
  stockId: number;
  quantity: number;
}

// Créer une commande (client uniquement)
export const apiCreateCommande = async (products: CommandeItem[]) => {
  const response = await api.post("/commandes", { products });
  return response.data;
};

// Valider une commande (client uniquement)
export const apiValidateCommande = async (id: number) => {
  const response = await api.put(`/commandes/${id}/validate`);
  return response.data;
};
