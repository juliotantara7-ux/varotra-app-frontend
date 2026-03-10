// ============================================================
// src/components/CAMonthChart.tsx
//
// Composant qui affiche un graphique en barres du CA mensuel
// pour l'année en cours (12 barres, une par mois)
//
// Reçoit les données depuis le composant parent (StatDashboard)
// via les props → pattern "composant stupide" (pas de logique métier)
// ============================================================

// BarChart = composant graphique de la bibliothèque MUI X Charts
// MUI X Charts est une extension de Material UI pour les graphiques
import { BarChart } from "@mui/x-charts/BarChart";

// On importe le TYPE TypeScript de l'item mensuel
// "import type" = importé uniquement pour la vérification de types (pas dans le bundle final)
// CaMensuelItem = { mois: number, ca: number } (défini dans statsApi.ts)
import type { CaMensuelItem } from "../features/states/statsApi";

// ============================================================
// DÉFINITION DES PROPS (interface TypeScript)
// Interface = contrat qui définit la forme des données attendues
// Props = les données passées par le composant parent
// ============================================================
interface Props {
  // data = tableau de 12 objets, un par mois
  // Exemple : [{ mois: 1, ca: 150000 }, { mois: 2, ca: 0 }, ...]
  data: CaMensuelItem[];
}

// Composant fonctionnel React avec destructuration des props
// { data }: Props = on extrait "data" des props et TypeScript vérifie le type
export default function CAMonthChart({ data }: Props) {

  // Tableau des labels des mois pour l'axe X du graphique
  // Indexé de 0 à 11 → correspond aux mois 1 à 12 de data
  const moisLabels: string[] = [
    "Jan","Fev","Mar","Avr","Mai","Jun",
    "Jul","Aou","Sep","Oct","Nov","Dec"
  ];

  // On extrait uniquement les valeurs de CA depuis le tableau de données
  // .map() parcourt chaque élément et retourne une nouvelle valeur
  // Résultat : [150000, 0, 230000, ...] (12 nombres)
  const values: number[] = data.map((m) => m.ca);

  return (
    <div>
      <h3>Chiffre d'affaire mensuel</h3>

      {/* BarChart = graphique en barres de MUI X Charts */}
      <BarChart
        // xAxis = configuration de l'axe horizontal (mois)
        // scaleType: "band" = chaque valeur a sa propre bande (parfait pour les catégories)
        // data: moisLabels = labels affichés sous chaque barre
        xAxis={[{ scaleType: "band", data: moisLabels }]}

        // series = les séries de données à afficher
        // Un objet par courbe/barre → ici une seule série (le CA)
        series={[{ data: values }]}

        // Dimensions fixes du graphique en pixels
        width={500}
        height={300}
      />
    </div>
  );
}
