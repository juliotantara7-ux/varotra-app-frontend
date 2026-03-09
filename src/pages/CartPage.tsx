// src/pages/CartPage.tsx
import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../store";
import { removeFromCart, clearCart, addToCart } from "../features/cart/cartSlice";
import "../styles/cart.css";

const CartPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((state: RootState) => state.cart);

  const totalGeneral = items.reduce((sum, item) => sum + item.priceTotal, 0);
  const totalArticles = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleIncrease = (item: (typeof items)[0]) => {
    dispatch(
      addToCart({
        id: item.id,
        designation: item.designation,
        quantity: 1,
        priceU: item.priceU,
      })
    );
  };

  const handleDecrease = (item: (typeof items)[0]) => {
    if (item.quantity <= 1) {
      dispatch(removeFromCart(item.id));
    } else {
      // On retire 1 en recréant l'item avec quantity négative n'est pas possible
      // On supprime et réinsère avec quantity - 1
      dispatch(removeFromCart(item.id));
      dispatch(
        addToCart({
          id: item.id,
          designation: item.designation,
          quantity: item.quantity - 1,
          priceU: item.priceU,
        })
      );
    }
  };

  return (
    <div className="cart-page">
      {/* Header */}
      <div className="cart-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Retour
        </button>
        <h1 className="cart-title">
          <span className="cart-icon-title">🛒</span> Mon Panier
          {items.length > 0 && (
            <span className="cart-count-title">{totalArticles} article{totalArticles > 1 ? "s" : ""}</span>
          )}
        </h1>
        {items.length > 0 && (
          <button className="clear-btn" onClick={() => dispatch(clearCart())}>
            🗑 Vider le panier
          </button>
        )}
      </div>

      {/* Panier vide */}
      {items.length === 0 ? (
        <div className="cart-empty">
          <div className="empty-icon">🛒</div>
          <h2>Votre panier est vide</h2>
          <p>Ajoutez des produits depuis le catalogue pour commencer.</p>
          <button className="shop-btn" onClick={() => navigate("/products")}>
            Voir le catalogue
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Liste des articles */}
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="item-avatar">
                  {item.designation.charAt(0).toUpperCase()}
                </div>

                <div className="item-info">
                  <h3 className="item-name">{item.designation}</h3>
                  <p className="item-unit-price">
                    Prix unitaire : <strong>{item.priceU.toLocaleString()} Ar</strong>
                  </p>
                </div>

                <div className="item-quantity-ctrl">
                  <button
                    className="qty-btn"
                    onClick={() => handleDecrease(item)}
                    aria-label="Diminuer"
                  >
                    −
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => handleIncrease(item)}
                    aria-label="Augmenter"
                  >
                    +
                  </button>
                </div>

                <div className="item-total">
                  {item.priceTotal.toLocaleString()} Ar
                </div>

                <button
                  className="item-remove"
                  onClick={() => dispatch(removeFromCart(item.id))}
                  aria-label="Supprimer"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Récapitulatif */}
          <div className="cart-summary">
            <h2 className="summary-title">Récapitulatif</h2>

            <div className="summary-rows">
              {items.map((item) => (
                <div key={item.id} className="summary-row">
                  <span className="summary-label">
                    {item.designation}
                    <em> ×{item.quantity}</em>
                  </span>
                  <span className="summary-value">
                    {item.priceTotal.toLocaleString()} Ar
                  </span>
                </div>
              ))}
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total</span>
              <span className="total-amount">{totalGeneral.toLocaleString()} Ar</span>
            </div>

            <button className="checkout-btn">
              ✅ Passer la commande
            </button>

            <button className="continue-btn" onClick={() => navigate("/products")}>
              Continuer les achats
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
