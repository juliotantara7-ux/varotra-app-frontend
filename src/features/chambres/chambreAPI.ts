// src/features/chambres/chambreAPI.ts
import axios from "axios";

// ===============================
// 🌟 Types
// ===============================

// Payload utilisé pour créer une chambre
export interface ChambrePayload {
  numero: string;
  type_chambre_id: number; // ✅ utiliser l'ID du type de chambre pour l'écriture
  disponible: boolean;
  image?: File;
}

// Réponse renvoyée par l'API après création ou récupération
export interface ChambreResponse {
  id: number;
  numero: string;
  type_chambre: {
    id: number;
    nom: string;
    prix: string;
    description?: string;
  }; // ✅ objet complet en lecture
  disponible: boolean;
  image?: string;
}

// Type du modèle TypeChambre (utile pour affichage détaillé)
export interface TypeChambre {
  id: number;
  nom: string;
  prix: string;
  description?: string;
}

// ===============================
// 🌟 Constante API
// ===============================
const API_URL = "http://localhost:8000/api";

// ===============================
// 🌟 Fonctions API
// ===============================

// 🔹 Créer une chambre (admin uniquement)
export async function createChambre(
  payload: ChambrePayload,
  token: string
): Promise<ChambreResponse> {
  const formData = new FormData();
  formData.append("numero", payload.numero);
  formData.append("type_chambre_id", String(payload.type_chambre_id)); // ✅ champ write_only
  formData.append("disponible", String(payload.disponible));
  if (payload.image) {
    formData.append("image", payload.image);
  }

  const { data } = await axios.post<ChambreResponse>(`${API_URL}/chambres/`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
}

// 🔹 Récupérer toutes les chambres (client/staff)
export async function fetchChambres(token: string): Promise<ChambreResponse[]> {
  const { data } = await axios.get<ChambreResponse[]>(`${API_URL}/chambres/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}
