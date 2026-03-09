import { api } from "../interceptor/interceptor";

export const createVenteApi = async (products: { stockId: number; quantity: number }[]) => {
  const response = await api.post("/ventes", { products });
  return response.data; // { vente, totalPrice }
};

export const fetchVentesApi = async () => {
  const response = await api.get("/ventes");
  return response.data; // tableau de ventes
};
