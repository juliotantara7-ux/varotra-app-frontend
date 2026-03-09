import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

import { logoutUser } from "../features/auth/authSlice";
import { useAuth } from "../features/auth/useAuth";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { addToCart, clearCart } from "../features/cart/cartSlice";
import { createVente } from "../features/vente/venteSlice";


import "../styles/navbar.css";
interface CartItem {
  id: number;
  designation: string;
  priceU: number;
  quantity: number;
  priceTotal: number;
}

type NavbarProps = {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
};

const Navbar = ({ isSidebarOpen, toggleSidebar }: NavbarProps) => {
  const [darkMode, setDarkMode] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
   const [lastSaleItems, setLastSaleItems] = useState<CartItem[]>([]);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { isAuthenticated, role, username } = useAuth();
  const { items: cartItems } = useSelector((state: RootState) => state.cart);

  const totalPrice = cartItems.reduce((sum, item) => sum + item.priceTotal, 0);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
    document.body.classList.toggle("dark-theme");
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setShowUserMenu(false);
    navigate("/login");
  };

  const handleQuantityUpdate = (
    id: number,
    newQuantity: number,
    priceU: number,
    designation: string
  ) => {
    if (newQuantity < 1) return;
    dispatch(addToCart({ id, designation, quantity: newQuantity, priceU }));
  };

  const handleValidateSale = async () => {
    try {
      const products = cartItems.map((item) => ({
        stockId: item.id,
        quantity: item.quantity,
      }));

      await dispatch(createVente(products)).unwrap();

      // ✅ garder une copie du panier avant de le vider
      setLastSaleItems(cartItems);

      setShowSuccessModal(true);
      dispatch(clearCart());
    } catch (error) {
      console.error("Erreur lors de la vente :", error);
    }
  };

  const handlePrintInvoice = () => {
    const printContent = document.getElementById("invoice-section")?.innerHTML;
    const printWindow = window.open("", "", "width=800,height=600");
    if (printWindow && printContent) {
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
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <>
      <header className={`navbar ${darkMode ? "navbar-dark" : ""}`}>
        {/* LEFT */}
        <div className="navbar-left">
          <button className="menu-btn" onClick={toggleSidebar}>
            {isSidebarOpen ? "✖" : "☰"}
          </button>
          <div className="navbar-logo">
            Vanilla <span className="logo-highlight">Shop</span>
          </div>
        </div>

        {/* RIGHT */}
        <div className="navbar-right">
          {/* Panier */}
          <div className="cart-menu">
            <ShoppingCartIcon
              fontSize="medium"
              sx={{ cursor: "pointer" }}
              onClick={() => setShowCart((prev) => !prev)}
            />
            {showCart && (
              <div className="cart-dropdown">
                <h4>🧾 Facture Panier</h4>
                {cartItems.length === 0 ? (
                  <p>Votre panier est vide</p>
                ) : (
                  <>
                    <table className="cart-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Désignation</th>
                          <th>PU</th>
                          <th>Qté</th>
                          <th>PT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cartItems.map((item) => (
                          <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.designation}</td>
                            <td>{item.priceU} Ar</td>
                            <td>
                              <input
                                type="number"
                                value={item.quantity}
                                min={1}
                                onChange={(e) =>
                                  handleQuantityUpdate(
                                    item.id,
                                    Number(e.target.value),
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
                    <div className="cart-total">
                      <strong>Total :</strong> {totalPrice} Ar
                    </div>
                    <button
                      className="validate-btn"
                      onClick={handleValidateSale}
                    >
                      ✅ Valider la commande
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Dark mode */}
          <button className="icon-btn" onClick={toggleDarkMode}>
            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </button>

          {/* User */}
          {isAuthenticated() && (
            <div className="user-menu">
              <AccountCircleIcon
                fontSize="large"
                onClick={() => setShowUserMenu((prev) => !prev)}
                sx={{ cursor: "pointer" }}
              />
              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-role">
                    <strong>Rôle :</strong> {role}
                  </div>
                  <div className="user-name">
                    <strong>Utilisateur :</strong> {username}
                  </div>
                  <button
                    className="dropdown-btn logout"
                    onClick={handleLogout}
                  >
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ✅ Modal succès avec facture imprimable */}
      {showSuccessModal && (
        <div className="modal-overlay" onClick={() => setShowSuccessModal(false)}>
          <div className="modal">
            <h2>🎉 Vente validée avec succès !</h2>
            <p>Votre commande a été enregistrée.</p>

            {/* Section facture imprimable */}
            <div id="invoice-section">
              <h2>🧾 Facture</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Désignation</th>
                    <th>PU</th>
                    <th>Qté</th>
                    <th>PT</th>
                  </tr>
                </thead>
                <tbody>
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
              <div style={{ marginTop: "10px", textAlign: "right" }}>
                <strong>Total :</strong>{" "}
                {lastSaleItems.reduce((sum, i) => sum + i.priceTotal, 0)} Ar
              </div>
            </div>

            {/* Boutons côte à côte */}
            <div
              style={{
                marginTop: "15px",
                display: "flex",
                gap: "12px",
                justifyContent: "center",
              }}
            >
              <button className="validate-btn" onClick={handlePrintInvoice}>
                🖨️ Imprimer la facture
              </button>
              <button
                className="validate-btn"
                onClick={() => setShowSuccessModal(false)}
              >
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
