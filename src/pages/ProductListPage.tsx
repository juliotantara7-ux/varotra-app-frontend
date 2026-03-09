import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchStocks } from "../features/stock/stockSlice1";
import { addToCart } from "../features/cart/cartSlice";
import type { RootState, AppDispatch } from "../store";
import "../styles/prodpageliste.css";

const API_URL = "http://localhost:3000";

const ProductListPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.stocks);

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    dispatch(fetchStocks());
  }, [dispatch]);

  const handleQuantityChange = (id: number, value: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, value),
    }));
  };

  const filteredItems = items.filter((product) =>
    product.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="products-page">
      <h1 className="page-title">Catalogue Produits</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Rechercher un produit..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && <p className="loading">⏳ Chargement...</p>}
      {error && <p className="error">{error}</p>}

      <div className="products-grid">
        {filteredItems.map((product) => {
          const imageUrl = product.imageUrl ? `${API_URL}/${product.imageUrl}` : null;
          const quantity = quantities[product.id] || 1;

          return (
            <div key={product.id} className="product-card">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.productName}
                  className="product-image"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.insertAdjacentHTML(
                      "afterend",
                      '<div class="no-image">Pas d\'image</div>'
                    );
                  }}
                />
              ) : (
                <div className="no-image">Pas d'image</div>
              )}

              <div className="product-info">
                <h3 className="product-name">{product.productName}</h3>
                <p className="price">💰 {product.price.toLocaleString()} Ar</p>
                <p className="quantity">📦 {product.quantity} disponible</p>
                <p className="date">
                  🗓 Ajouté le {new Date(product.date).toLocaleDateString("fr-FR")}
                </p>
              </div>

              <div className="product-actions">
                <div className="quantity-selector">
                  <button onClick={() => handleQuantityChange(product.id, quantity - 1)}>-</button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(product.id, Number(e.target.value))}
                  />
                  <button onClick={() => handleQuantityChange(product.id, quantity + 1)}>+</button>
                </div>
                <button
                  className="add-btn"
                  onClick={() =>
                    dispatch(
                      addToCart({
                        id: product.id,
                        designation: product.productName,
                        quantity,
                        priceU: product.price,
                      })
                    )
                  }
                >
                  🛒 Ajouter ({quantity})
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductListPage;
