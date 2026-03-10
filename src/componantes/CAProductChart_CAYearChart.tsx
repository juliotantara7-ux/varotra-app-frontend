// ============================================================
// src/components/CAProductChart.tsx
//
// Composant qui affiche un graphique en barres du CA par produit
// Chaque barre représente le CA total généré par un produit
// Trié par CA décroissant (le plus rentable en premier) côté backend
// ============================================================

import { BarChart } from "@mui/x-charts/BarChart";

// CaProduitItem = { id, productName, price, ca, quantiteVendue }
// Défini dans statsApi.ts, correspond à la réponse du backend
import type { CaProduitItem } from "../features/states/statsApi";

interface Props {
  // data = tableau de produits avec leur CA respectif
  // Ex: [{ productName: "Vanille", ca: 500000, ... }, ...]
  data: CaProduitItem[];
}

export default function CAProductChart({ data }: Props) {

  // On extrait les noms des produits pour l'axe X (labels des barres)
  // Résultat : ["Vanille", "Café", "Ylang-ylang", ...]
  const names: string[] = data.map((p) => p.productName);

  // On extrait les valeurs de CA pour chaque produit (hauteur des barres)
  // Résultat : [500000, 320000, 180000, ...]
  const values: number[] = data.map((p) => p.ca);

  return (
    <div>
      <h3>CA par produit</h3>

      <BarChart
        // L'axe X affiche les noms des produits
        // scaleType: "band" = une barre par catégorie (nom de produit)
        xAxis={[{ scaleType: "band", data: names }]}

        // Une seule série = les CA de chaque produit
        series={[{ data: values }]}

        // Plus large que CAMonthChart car potentiellement beaucoup de produits
        width={900}
        height={400}
      />
    </div>
  );
}


// ============================================================
// src/components/CAYearChart.tsx
//
// Composant qui affiche un graphique en LIGNE du CA par année
// Une ligne qui montre l'évolution du CA d'une année à l'autre
//
// Différence avec CAMonthChart :
//   - Utilise LineChart (courbe) au lieu de BarChart (barres)
//   - L'axe X = des années (nombres) et non des catégories
// ============================================================

import { LineChart } from "@mui/x-charts/LineChart";

// CaAnnuelItem = { annee: number, ca: number }
import type { CaAnnuelItem } from "../features/states/statsApi";

interface YearProps {
  // data = tableau d'objets { annee, ca }
  // Ex: [{ annee: 2023, ca: 1200000 }, { annee: 2024, ca: 1850000 }]
  data: CaAnnuelItem[];
}

export function CAYearChart({ data }: YearProps) {

  // On extrait les années pour l'axe X
  // Résultat : [2023, 2024, 2025]
  const years: number[] = data.map((y) => y.annee);

  // On extrait les CA correspondants pour la courbe
  // Résultat : [1200000, 1850000, 2100000]
  const values: number[] = data.map((y) => y.ca);

  return (
    <div>
      <h3>Chiffre d'affaire annuel</h3>

      {/* LineChart = graphique en ligne/courbe de MUI X Charts */}
      <LineChart
        // xAxis avec data numérique (pas scaleType "band" car ce sont des nombres)
        xAxis={[{ data: years }]}

        // Une seule série = la courbe du CA annuel
        series={[{ data: values }]}

        width={500}
        height={300}
      />
    </div>
  );
}
