// ============================================================
// src/components/Navbar.tsx
//
// Composant de barre de navigation principale (en haut de page)
//
// FONCTIONNALITÉS :
//   - Toggle sidebar (ouvrir/fermer le menu latéral)
//   - Panier d'achat avec tableau récapitulatif
//   - Validation d'une vente (dispatch vers Redux)
//   - Modal de succès avec facture imprimable
//   - Mode sombre / clair (dark mode)
//   - Menu utilisateur (rôle, nom, déconnexion)
// ============================================================

// useState = hook pour gérer les états locaux du composant
import { useState } from "react";

// useNavigate = hook React Router pour naviguer programmatiquement
// Ex: navigate("/login") redirige vers la page login
import { useNavigate } from "react-router-dom";

// Icônes MUI (Material UI Icons)
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

// Actions Redux pour la gestion de l'authentification
import { logoutUser } from "../features/auth/authSlice";

// Hook personnalisé qui expose les infos de l'utilisateur connecté
// (isAuthenticated, role, username) depuis le store Redux
import { useAuth } from "../features/auth/useAuth";

// Hooks Redux
// useDispatch = envoyer des actions au store Redux
// useSelector = lire des données depuis le store Redux
import { useDispatch, useSelector } from "react-redux";

// Types TypeScript pour le store Redux
import type { AppDispatch, RootState } from "../store";

// Actions Redux du panier
import { addToCart, clearCart } from "../features/cart/cartSlice";

// Action Redux pour créer une vente (appel API)
import { createVente } from "../features/vente/venteSlice";

// CSS de la navbar
import "../styles/navbar.css";

// ============================================================
// TYPES TYPESCRIPT
// ============================================================

// Structure d'un article dans le panier
interface CartItem {
  id: number;           // ID du produit (Stock.id)
  designation: string;  // Nom du produit
  priceU: number;       // Prix unitaire
  quantity: number;     // Quantité dans le panier
  priceTotal: number;   // Sous-total (priceU × quantity)
}

// Props attendues par Navbar (passées depuis Layout.tsx)
type NavbarProps = {
  isSidebarOpen: boolean;   // État actuel de la sidebar
  toggleSidebar: () => void; // Fonction pour inverser l'état
};

// ============================================================
// COMPOSANT NAVBAR
// ============================================================
const Navbar = ({ isSidebarOpen, toggleSidebar }: NavbarProps) => {

  // --- ÉTATS LOCAUX (useState) ---

  // Mode sombre activé ou non
  const [darkMode, setDarkMode] = useState(false);

  // Afficher/masquer le menu déroulant utilisateur
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Afficher/masquer le dropdown du panier
  const [showCart, setShowCart] = useState(false);

  // Afficher/masquer la modal de succès après une vente
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Copie du panier au moment de la validation (pour afficher dans la facture)
  // Le panier est vidé après validation, donc on garde une copie ici
  const [lastSaleItems, setLastSaleItems] = useState<CartItem[]>([]);

  // --- HOOKS REDUX & NAVIGATION ---

  // dispatch = fonction pour envoyer des actions Redux au store
  // AppDispatch = type qui inclut le support des actions asynchrones (Thunk)
  const dispatch = useDispatch<AppDispatch>();

  // useNavigate = pour rediriger après déconnexion
  const navigate = useNavigate();

  // Données de l'utilisateur connecté depuis le store Redux
  const { isAuthenticated, role, username } = useAuth();

  // Lecture du panier depuis le store Redux
  // state.cart.items = tableau des articles dans le panier
  const { items: cartItems } = useSelector((state: RootState) => state.cart);

  // Calcul du prix total du panier (somme de tous les sous-totaux)
  // reduce() accumule les valeurs : sum commence à 0 et on ajoute chaque priceTotal
  const totalPrice = cartItems.reduce((sum, item) => sum + item.priceTotal, 0);

  // --- FONCTIONS HANDLERS ---

  // Toggle du mode sombre : inverse l'état ET ajoute/retire la classe CSS sur <body>
  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
    // classList.toggle = ajoute la classe si absente, la retire si présente
    document.body.classList.toggle("dark-theme");
  };

  // Déconnexion : dispatch l'action logout puis redirige vers /login
  const handleLogout = async () => {
    await dispatch(logoutUser()); // Efface le token/user du store Redux
    setShowUserMenu(false);       // Ferme le menu utilisateur
    navigate("/login");           // Redirige vers la page de connexion
  };

  // Mise à jour de la quantité d'un article dans le panier
  // addToCart avec une nouvelle quantité écrase l'ancienne (logique dans cartSlice)
  const handleQuantityUpdate = (
    id: number,
    newQuantity: number,
    priceU: number,
    designation: string
  ) => {
    // On ne permet pas une quantité inférieure à 1
    if (newQuantity < 1) return;
    dispatch(addToCart({ id, designation, quantity: newQuantity, priceU }));
  };

  // Validation de la vente : envoie les articles au backend
  const handleValidateSale = async () => {
    try {
      // On formate les données pour l'API : tableau de { stockId, quantity }
      const products = cartItems.map((item) => ({
        stockId: item.id,
        quantity: item.quantity,
      }));

      // dispatch(createVente(products)) = appel API POST /api/ventes
      // .unwrap() = lève une exception si l'action échoue (sinon elle serait silencieuse)
      await dispatch(createVente(products)).unwrap();

      // On sauvegarde le panier AVANT de le vider (pour afficher la facture)
      setLastSaleItems(cartItems);

      // Affichage de la modal de succès
      setShowSuccessModal(true);

      // Vidage du panier dans le store Redux
      dispatch(clearCart());

    } catch (error) {
      console.error("Erreur lors de la vente :", error);
    }
  };

  // Impression de la facture via l'API native du navigateur
  const handlePrintInvoice = () => {
    // On récupère le contenu HTML de la section facture (par son ID)
    const printContent = document.getElementById("invoice-section")?.innerHTML;

    // window.open() ouvre une nouvelle fenêtre/onglet vide
    const printWindow = window.open("", "", "width=800,height=600");

    if (printWindow && printContent) {
      // On injecte un HTML complet dans la nouvelle fenêtre
      // avec les styles CSS intégrés pour que l'impression soit jolie
      printWindow.document.write(`
        <html>
          <head>
            <title>Facture</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ccc; padding: 8px; text-align: center; }
              th { background: #f1c40f; color: #000; }
              h2 { text-align: center; color: #27ae60; }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      printWindow.document.close(); // Finalise l'écriture du document
      printWindow.print();          // Déclenche la boîte de dialogue d'impression
    }
  };

  // ============================================================
  // RENDU JSX
  // On utilise <> (Fragment) pour retourner plusieurs éléments
  // sans ajouter de <div> inutile dans le DOM
  // ============================================================
  return (
    <>
      {/* BARRE DE NAVIGATION PRINCIPALE */}
      <header className={`navbar ${darkMode ? "navbar-dark" : ""}`}>

        {/* ---- CÔTÉ GAUCHE : bouton sidebar + logo ---- */}
        <div className="navbar-left">

          {/* Bouton pour ouvrir/fermer la sidebar
              Affiche ✖ si ouverte, ☰ si fermée */}
          <button className="menu-btn" onClick={toggleSidebar}>
            {isSidebarOpen ? "✖" : "☰"}
          </button>

          <div className="navbar-logo">
            Vanilla <span className="logo-highlight">Shop</span>
          </div>
        </div>

        {/* ---- CÔTÉ DROIT : panier + darkmode + user ---- */}
        <div className="navbar-right">

          {/* 🛒 PANIER */}
          <div className="cart-menu">
            {/* Clic sur l'icône → toggle l'affichage du dropdown */}
            <ShoppingCartIcon
              fontSize="medium"
              sx={{ cursor: "pointer" }}
              onClick={() => setShowCart((prev) => !prev)}
            />

            {/* Dropdown du panier (conditionnel : affiché seulement si showCart=true) */}
            {showCart && (
              <div className="cart-dropdown">
                <h4>🧾 Facture Panier</h4>

                {/* Si le panier est vide → message, sinon → tableau */}
                {cartItems.length === 0 ? (
                  <p>Votre panier est vide</p>
                ) : (
                  <>
                    {/* Tableau récapitulatif du panier */}
                    <table className="cart-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Désignation</th>
                          <th>PU</th>   {/* Prix Unitaire */}
                          <th>Qté</th>  {/* Quantité */}
                          <th>PT</th>   {/* Prix Total */}
                        </tr>
                      </thead>
                      <tbody>
                        {/* Une ligne par article du panier */}
                        {cartItems.map((item) => (
                          <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.designation}</td>
                            <td>{item.priceU} Ar</td>
                            <td>
                              {/* Champ de quantité modifiable directement dans le panier */}
                              <input
                                type="number"
                                value={item.quantity}
                                min={1}
                                onChange={(e) =>
                                  handleQuantityUpdate(
                                    item.id,
                                    Number(e.target.value), // Conversion string → number
                                    item.priceU,
                                    item.designation
                                  )
                                }
                              />
                            </td>
                            <td>{item.priceTotal} Ar</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Total général du panier */}
                    <div className="cart-total">
                      <strong>Total :</strong> {totalPrice} Ar
                    </div>

                    {/* Bouton de validation de la vente */}
                    <button className="validate-btn" onClick={handleValidateSale}>
                      ✅ Valider la commande
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 🌙 BOUTON DARK MODE */}
          <button className="icon-btn" onClick={toggleDarkMode}>
            {/* Affiche l'icône inverse de l'état actuel */}
            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </button>

          {/* 👤 MENU UTILISATEUR (affiché seulement si connecté) */}
          {isAuthenticated() && (
            <div className="user-menu">
              {/* Clic sur l'icône → toggle le dropdown */}
              <AccountCircleIcon
                fontSize="large"
                onClick={() => setShowUserMenu((prev) => !prev)}
                sx={{ cursor: "pointer" }}
              />

              {/* Dropdown avec infos utilisateur et bouton déconnexion */}
              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-role">
                    <strong>Rôle :</strong> {role}
                  </div>
                  <div className="user-name">
                    <strong>Utilisateur :</strong> {username}
                  </div>
                  <button className="dropdown-btn logout" onClick={handleLogout}>
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ============================================================
          MODAL DE SUCCÈS (affichée après une vente validée)
          Conditionnel : affichée seulement si showSuccessModal=true
          ============================================================ */}
      {showSuccessModal && (
        // Overlay sombre derrière la modal
        // Clic sur l'overlay → ferme la modal
        <div className="modal-overlay" onClick={() => setShowSuccessModal(false)}>

          {/* La modal elle-même
              stopPropagation() empêcherait le clic sur la modal de fermer l'overlay
              (non implémenté ici mais bonne pratique) */}
          <div className="modal">
            <h2>🎉 Vente validée avec succès !</h2>
            <p>Votre commande a été enregistrée.</p>

            {/* Section facture (ciblée par getElementById pour l'impression) */}
            <div id="invoice-section">
              <h2>🧾 Facture</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Désignation</th>
                    <th>PU</th><th>Qté</th><th>PT</th>
                  </tr>
                </thead>
                <tbody>
                  {/* lastSaleItems = copie du panier sauvegardée avant le clearCart() */}
                  {lastSaleItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.designation}</td>
                      <td>{item.priceU} Ar</td>
                      <td>{item.quantity}</td>
                      <td>{item.priceTotal} Ar</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Total de la facture recalculé depuis lastSaleItems */}
              <div style={{ marginTop: "10px", textAlign: "right" }}>
                <strong>Total :</strong>{" "}
                {/* {" "} = espace insécable entre "Total :" et la valeur */}
                {lastSaleItems.reduce((sum, i) => sum + i.priceTotal, 0)} Ar
              </div>
            </div>

            {/* Boutons d'action de la modal */}
            <div style={{ marginTop: "15px", display: "flex", gap: "12px", justifyContent: "center" }}>
              {/* Ouvre une fenêtre d'impression avec la facture */}
              <button className="validate-btn" onClick={handlePrintInvoice}>
                🖨️ Imprimer la facture
              </button>
              {/* Ferme la modal */}
              <button className="validate-btn" onClick={() => setShowSuccessModal(false)}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
