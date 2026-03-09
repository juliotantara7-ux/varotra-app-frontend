// src/pages/ProduitManage.tsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchStocks, deleteStock, updateStock } from "../features/stock/stockSlice1";
import type { RootState, AppDispatch } from "../store";
import "../styles/Prodmanage.css";

const API_URL = "http://localhost:3000";

const ProduitManage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.stocks);

  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editPrice, setEditPrice] = useState<string>("");
  const [editQuantity, setEditQuantity] = useState<string>("");

  const [confirmAction, setConfirmAction] = useState<{
    type: "update" | "delete" | null;
    productId: number | null;
  }>({ type: null, productId: null });

  useEffect(() => {
    dispatch(fetchStocks());
  }, [dispatch]);

  const handleConfirm = () => {
    if (confirmAction.type === "delete" && confirmAction.productId) {
      dispatch(deleteStock(confirmAction.productId));
    }
    if (confirmAction.type === "update" && confirmAction.productId) {
      const formData = new FormData();
      formData.append("productName", editName);
      formData.append("price", editPrice);
      formData.append("quantity", editQuantity);
      dispatch(updateStock({ id: confirmAction.productId, formData }));
    }
    setConfirmAction({ type: null, productId: null });
    setSelectedProduct(null);
  };

  return (
    <div className="products-page">
      <h1 className="page-title">Catalogue Produits</h1>

      {loading && <p className="loading">⏳ Chargement...</p>}
      {error && <p className="error">{error}</p>}

      <div className="products-grid">
        {items.map((product) => {
          const imageUrl = product.imageUrl ? `${API_URL}/${product.imageUrl}` : null;

          return (
            <div key={product.id} className="product-card">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.productName}
                  className="product-image"
                  onClick={() => {
                    setSelectedProduct(product.id);
                    setEditName(product.productName);
                    setEditPrice(product.price.toString());
                    setEditQuantity(product.quantity.toString());
                  }}
                />
              ) : (
                <div
                  className="no-image"
                  onClick={() => setSelectedProduct(product.id)}
                >
                  Pas d'image
                </div>
              )}

              <div className="product-info">
                <h3 className="product-name">{product.productName}</h3>
                <p className="price">💰 {product.price.toLocaleString()} Ar</p>
                <p className="quantity">📦 {product.quantity} en stock</p>
                <p className="date">
                  🗓 Ajouté le {new Date(product.date).toLocaleDateString("fr-FR")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ✅ Fenêtre modale */}
      {selectedProduct !== null && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Modifier le produit</h2>

            <label>Nom du produit</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Nom du produit"
            />

            <label>Prix</label>
            <input
              type="number"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              placeholder="Prix"
            />

            <label>Quantité</label>
            <input
              type="number"
              value={editQuantity}
              onChange={(e) => setEditQuantity(e.target.value)}
              placeholder="Quantité"
            />

            <div className="modal-actions">
              <button
                className="edit-btn"
                onClick={() => setConfirmAction({ type: "update", productId: selectedProduct })}
              >
                ✏️ Modifier
              </button>
              <button
                className="delete-btn"
                onClick={() => setConfirmAction({ type: "delete", productId: selectedProduct })}
              >
                🗑 Supprimer
              </button>
              <button
                className="close-btn"
                onClick={() => setSelectedProduct(null)}
              >
                ❌ Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Fenêtre de confirmation */}
      {confirmAction.type && (
        <div className="confirm-overlay" onClick={() => setConfirmAction({ type: null, productId: null })}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>Confirmation</h3>
            <p>
              {confirmAction.type === "delete"
                ? "Voulez-vous vraiment supprimer ce produit ?"
                : "Voulez-vous enregistrer les modifications ?"}
            </p>
            <div className="confirm-actions">
              <button className="confirm-btn" onClick={handleConfirm}>
                ✅ Confirmer
              </button>
              <button
                className="cancel-btn"
                onClick={() => setConfirmAction({ type: null, productId: null })}
              >
                ❌ Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProduitManage;
