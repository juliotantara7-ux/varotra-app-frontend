import axios from "axios";

export interface PaiementPayload {
  reservation_id: number;   // ✅ utiliser reservation_id
  mode: string;
  reference: string;
}

export interface PaiementResponse {
  id: number;
  reservation: number;
  mode: string;
  reference: string;
  montant: number;
  nom_client: string;
  email_client: string;
  date: string;
}

const API_URL = "http://localhost:8000/api";

function authHeader(token: string) {
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
}

export async function createPaiement(payload: PaiementPayload, token: string) {
  const { data } = await axios.post<PaiementResponse>(
    `${API_URL}/paiements/`,
    payload,
    authHeader(token)
  );
  return data;
}

export async function fetchPaiements(token: string): Promise<PaiementResponse[]> {
  const { data } = await axios.get<PaiementResponse[]>(
    `${API_URL}/paiements/`,
    authHeader(token)
  );
  return data;
}
