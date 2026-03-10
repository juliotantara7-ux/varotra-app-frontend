// ============================================================
// src/components/CAOverview.tsx
//
// Composant d'affichage simple du chiffre d'affaires GLOBAL
// (somme de toutes les ventes depuis le début)
//
// C'est un composant "presentational" (ou "dumb component") :
//   - Il ne gère pas de state
//   - Il ne fait pas d'appels API
//   - Il affiche juste ce qu'on lui passe en props
// ============================================================

// Import du fichier CSS spécifique au dashboard de stats
import "../styles/StatDashboard.css";

// ============================================================
// DÉFINITION DES PROPS
// Ce composant n'a besoin que d'un seul chiffre : le CA global
// ============================================================
interface Props {
  // caGlobal = nombre décimal (ex: 1250000.5)
  // Calculé côté backend : SELECT SUM(totalPrice) FROM Ventes
  caGlobal: number;
}

// Composant fonctionnel avec destructuration directe des props
export default function CAOverview({ caGlobal }: Props) {
  return (
    // Classe CSS "ca-overview" pour le style de cette carte
    <div className="ca-overview">
      <h2>Chiffre d'affaire total</h2>

      {/* 
        toLocaleString() = formate le nombre selon la locale du navigateur
        En France/Madagascar : 1250000 → "1 250 000"
        Rend le nombre plus lisible qu'un simple {caGlobal}
        "Ar" = Ariary, la monnaie malgache
      */}
      <p>{caGlobal.toLocaleString()} Ar</p>
    </div>
  );
}
