// src/features/stats/statsApi.ts

const API_URL = "http://localhost:3000/api";

// ─── Types exportés ───────────────────────────────────────
export interface CaMensuelItem {
  mois: number;
  ca: number;
}

export interface CaAnnuelItem {
  annee: number;
  ca: number;
}

export interface CaProduitItem {
  id: number;
  productName: string;
  price: number;
  ca: number;
  quantiteVendue: number;
}

export interface StatsData {
  caGlobal: number;
  caAnnuel: CaAnnuelItem[];
  caMensuel: CaMensuelItem[];
  caParProduit: CaProduitItem[];
  anneeActuelle: number;
}

export interface CaAnneeData {
  annee: number;
  caTotal: number;
  caMensuel: CaMensuelItem[];
}

// ─── Helper headers ───────────────────────────────────────
function getHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ─── Fetch CA global + mensuel + annuel + par produit ─────
export async function fetchCAAll(): Promise<StatsData> {
  const res = await fetch(`${API_URL}/stats/ca`, { headers: getHeaders() });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`fetchCAAll [${res.status}] : ${msg}`);
  }
  return res.json();
}

// ─── Fetch CA mensuel d'une année précise ─────────────────
export async function fetchCAByAnnee(annee: number): Promise<CaAnneeData> {
  const res = await fetch(`${API_URL}/stats/ca/annee/${annee}`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`fetchCAByAnnee [${res.status}] : ${msg}`);
  }
  return res.json();
}
