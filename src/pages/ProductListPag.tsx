// src/pages/ProductListPage.tsx
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchStocks,
  searchStocks,
  clearSearch,
  addToCart,
  removeFromCart,
  updateCartQty,
  clearCart,
} from "../features/stock/stockSlice1";
import type { RootState, AppDispatch } from "../store";
import { apiCreateCommande, apiValidateCommande } from "../features/commande/commandeApi";
import "../styles/ProductListPage.css";

const API_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:3000";

const getImageUrl = (imageUrl?: string): string | null => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http")) return imageUrl;
  return `${API_URL}/${imageUrl.replace(/\\/g, "/")}`;
};

const ProductListPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, searchResults, cart, loading, searchLoading } = useSelector(
    (state: RootState) => state.stocks
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [qtyMap, setQtyMap] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<(typeof items)[0] | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    dispatch(fetchStocks());
  }, [dispatch]);

  // Recherche avec debounce 400ms
  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (searchTerm.trim().length === 0) {
      dispatch(clearSearch());
      return;
    }
    searchTimeout.current = setTimeout(() => {
      dispatch(searchStocks(searchTerm.trim()));
    }, 400);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchTerm, dispatch]);

  const displayed = searchResults !== null ? searchResults : items;

  const getQty = (id: number) => qtyMap[id] ?? 1;
  const setQty = (id: number, val: number, max: number) =>
    setQtyMap((prev) => ({ ...prev, [id]: Math.min(Math.max(1, val), max) }));

  const handleAddToCart = (stock: (typeof items)[0]) => {
    dispatch(addToCart({ stock, qty: getQty(stock.id) }));
  };

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cart.reduce((s, c) => s + c.stock.price * c.qty, 0);

  const handleOrder = async () => {
    if (!cart.length) return;
    setOrderLoading(true);
    setOrderError(null);
    setOrderSuccess(null);
    try {
      const products = cart.map((c) => ({ stockId: c.stock.id, quantity: c.qty }));
      const res = await apiCreateCommande(products);
      await apiValidateCommande(res.commande.id);
      setOrderSuccess("Commande passée avec succès !");
      dispatch(clearCart());
      dispatch(fetchStocks());
      setTimeout(() => { setCartOpen(false); setOrderSuccess(null); }, 2500);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setOrderError(msg || "Erreur lors de la commande.");
    } finally {
      setOrderLoading(false);
    }
  };

  return (
    <div className="plp-root">
      {/* ── HEADER ── */}
      <header className="plp-header">
        <div className="plp-header-left">
          <span className="plp-logo-mark">◆</span>
          <div>
            <h1 className="plp-title">Catalogue</h1>
            <p className="plp-sub">{displayed.length} produit{displayed.length !== 1 ? "s" : ""}</p>
          </div>
        </div>

        <div className="plp-header-right">
          {/* Barre de recherche */}
          <div className="plp-search-wrap">
            <svg className="plp-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              className="plp-search-input"
              type="text"
              placeholder="Rechercher un produit…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchLoading && <span className="plp-search-spin">⏳</span>}
            {searchTerm && (
              <button className="plp-search-clear" onClick={() => setSearchTerm("")}>✕</button>
            )}
          </div>

          {/* Bouton panier */}
          <button className="plp-cart-btn" onClick={() => setCartOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            <span>Panier</span>
            {cartCount > 0 && <span className="plp-cart-badge">{cartCount}</span>}
          </button>
        </div>
      </header>

      {/* ── MESSAGES ── */}
      {loading && (
        <div className="plp-state">
          <div className="plp-spinner" />
          <span>Chargement des produits…</span>
        </div>
      )}

      {/* ── GRILLE PRODUITS ── */}
      {!loading && (
        <div className="plp-grid">
          {displayed.map((product, i) => {
            const imgUrl = getImageUrl(product.imageUrl);
            const inCart = cart.find((c) => c.stock.id === product.id);
            const outOfStock = product.quantity === 0;

            return (
              <article
                key={product.id}
                className="plp-card"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* Image */}
                <div className="plp-card-img" onClick={() => setDetailProduct(product)}>
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={product.productName}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                        e.currentTarget.nextElementSibling?.classList.remove("plp-img-hide");
                      }}
                    />
                  ) : null}
                  <div className={`plp-img-placeholder${imgUrl ? " plp-img-hide" : ""}`}>
                    <span>📦</span>
                  </div>
                  {outOfStock && <div className="plp-badge plp-badge-out">Épuisé</div>}
                  {inCart && <div className="plp-badge plp-badge-in">✓ Panier</div>}
                  <div className="plp-card-overlay">
                    <span>Voir détail →</span>
                  </div>
                </div>

                {/* Infos */}
                <div className="plp-card-body">
                  <h3 className="plp-card-name" onClick={() => setDetailProduct(product)}>
                    {product.productName}
                  </h3>
                  <div className="plp-card-meta">
                    <span className="plp-card-price">{product.price.toLocaleString()} Ar</span>
                    <span className={`plp-stock-tag ${outOfStock ? "out" : "in"}`}>
                      {outOfStock ? "Rupture" : `${product.quantity} dispo`}
                    </span>
                  </div>

                  {!outOfStock && (
                    <div className="plp-card-actions">
                      <div className="plp-qty">
                        <button onClick={() => setQty(product.id, getQty(product.id) - 1, product.quantity)}>−</button>
                        <span>{getQty(product.id)}</span>
                        <button onClick={() => setQty(product.id, getQty(product.id) + 1, product.quantity)}>+</button>
                      </div>
                      <button className="plp-add-btn" onClick={() => handleAddToCart(product)}>
                        Ajouter
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}

          {displayed.length === 0 && !loading && (
            <div className="plp-empty">
              <span>🔍</span>
              <p>Aucun produit trouvé{searchTerm ? ` pour « ${searchTerm} »` : ""}</p>
            </div>
          )}
        </div>
      )}

      {/* ════ MODAL DÉTAIL ════ */}
      {detailProduct && (
        <div className="plp-overlay" onClick={() => setDetailProduct(null)}>
          <div className="plp-modal" onClick={(e) => e.stopPropagation()}>
            <button className="plp-modal-close" onClick={() => setDetailProduct(null)}>✕</button>
            <div className="plp-modal-layout">
              <div className="plp-modal-img">
                {getImageUrl(detailProduct.imageUrl) ? (
                  <img src={getImageUrl(detailProduct.imageUrl)!} alt={detailProduct.productName} />
                ) : (
                  <div className="plp-img-placeholder"><span>📦</span></div>
                )}
              </div>
              <div className="plp-modal-info">
                <h2>{detailProduct.productName}</h2>
                <p className="plp-modal-price">{detailProduct.price.toLocaleString()} Ar</p>
                <div className="plp-modal-rows">
                  <div className="plp-modal-row">
                    <span>Stock</span><strong>{detailProduct.quantity} unités</strong>
                  </div>
                  <div className="plp-modal-row">
                    <span>Référence</span><strong>#{detailProduct.id}</strong>
                  </div>
                  <div className="plp-modal-row">
                    <span>Ajouté le</span>
                    <strong>{new Date(detailProduct.date).toLocaleDateString("fr-FR")}</strong>
                  </div>
                </div>
                {detailProduct.quantity > 0 && (
                  <>
                    <div className="plp-qty plp-qty-lg">
                      <button onClick={() => setQty(detailProduct.id, getQty(detailProduct.id) - 1, detailProduct.quantity)}>−</button>
                      <span>{getQty(detailProduct.id)}</span>
                      <button onClick={() => setQty(detailProduct.id, getQty(detailProduct.id) + 1, detailProduct.quantity)}>+</button>
                    </div>
                    <button
                      className="plp-add-btn plp-add-btn-lg"
                      onClick={() => { handleAddToCart(detailProduct); setDetailProduct(null); }}
                    >
                      Ajouter au panier — {(detailProduct.price * getQty(detailProduct.id)).toLocaleString()} Ar
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════ DRAWER PANIER ════ */}
      <div className={`plp-drawer-overlay${cartOpen ? " open" : ""}`} onClick={() => setCartOpen(false)} />
      <aside className={`plp-drawer${cartOpen ? " open" : ""}`}>
        <div className="plp-drawer-header">
          <h2>Mon Panier</h2>
          <button onClick={() => setCartOpen(false)}>✕</button>
        </div>

        {cart.length === 0 ? (
          <div className="plp-drawer-empty">
            <span>🛒</span>
            <p>Votre panier est vide</p>
          </div>
        ) : (
          <>
            <div className="plp-drawer-list">
              {cart.map((item) => (
                <div key={item.stock.id} className="plp-drawer-item">
                  <div className="plp-drawer-item-img">
                    {getImageUrl(item.stock.imageUrl)
                      ? <img src={getImageUrl(item.stock.imageUrl)!} alt={item.stock.productName} />
                      : <span>📦</span>}
                  </div>
                  <div className="plp-drawer-item-info">
                    <p className="plp-drawer-item-name">{item.stock.productName}</p>
                    <p className="plp-drawer-item-price">{item.stock.price.toLocaleString()} Ar</p>
                  </div>
                  <div className="plp-drawer-item-right">
                    <div className="plp-qty plp-qty-sm">
                      <button onClick={() => dispatch(updateCartQty({ id: item.stock.id, qty: item.qty - 1 }))}>−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => dispatch(updateCartQty({ id: item.stock.id, qty: item.qty + 1 }))}>+</button>
                    </div>
                    <span className="plp-drawer-item-total">
                      {(item.stock.price * item.qty).toLocaleString()} Ar
                    </span>
                    <button
                      className="plp-drawer-remove"
                      onClick={() => dispatch(removeFromCart(item.stock.id))}
                    >🗑</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="plp-drawer-footer">
              <div className="plp-drawer-total">
                <span>Total</span>
                <strong>{cartTotal.toLocaleString()} Ar</strong>
              </div>
              {orderError && <p className="plp-drawer-error">⚠️ {orderError}</p>}
              {orderSuccess && <p className="plp-drawer-success">✅ {orderSuccess}</p>}
              <button
                className="plp-order-btn"
                onClick={handleOrder}
                disabled={orderLoading}
              >
                {orderLoading ? "Traitement…" : "Passer la commande"}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default ProductListPage;
