// src/features/auth/authApi.ts
import axios, { type AxiosInstance } from "axios";

// Instance Axios configurée pour l'authentification
const apiAuth: AxiosInstance = axios.create({
  baseURL: "http://localhost:3000/api/auth",
});

// Fonction login : envoie email + password au backend et récupère le JWT
export const apiLogin = async (email: string, password: string): Promise<string> => {
  const response = await apiAuth.post("/login", { email, password });
  return response.data.token; // renvoie le JWT
};

// Fonction logout : côté front on supprime juste le token
export const apiLogout = async (): Promise<void> => {
  return Promise.resolve();
};
