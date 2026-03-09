// src/pages/ProductsPage.tsx
// Remplace l'ancien ProductsPage.tsx

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { fetchStocks } from "../features/stock/stockSlice1";
import { apiCreateCommande, apiValidateCommande } from "../features/commande/commandeApi";

interface Stock {
  id: number;
  productName: string;
  quantity: number;
  price: number;
  imageUrl?: string;
  date: string;
}

interface CartItem {
  stock: Stock;
  qty: number;
}

type ModalState = { type: "detail"; stock: Stock } | { type: "cart" } | null;

// ✅ CORRECTION IMAGES
// Multer stocke : "uploads/1234567890-photo.jpg"  (avec le dossier)
// Express sert  : http://localhost:3000/uploads/photo.jpg
// Donc : BASE_URL + "/" + imageUrl  =  http://localhost:3000/uploads/1234567890-photo.jpg ✅
const BASE_URL = "http://localhost:3000";

const getImageUrl = (imageUrl?: string): string | null => {
  if (!imageUrl) return null;
  // Si c'est déjà une URL complète, on la garde
  if (imageUrl.startsWith("http")) return imageUrl;
  // Normaliser les backslashes Windows en slashes
  const normalized = imageUrl.replace(/\\/g, "/");
  return `${BASE_URL}/${normalized}`;
};

export default function ProductsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((s: RootState) => s.stocks);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [search, setSearch] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [qtyMap, setQtyMap] = useState<Record<number, number>>({});

  useEffect(() => { dispatch(fetchStocks()); }, [dispatch]);

  const filtered = items.filter((s) =>
    s.productName.toLowerCase().includes(search.toLowerCase())
  );

  const getQty = (id: number) => qtyMap[id] ?? 1;
  const setQty = (id: number, val: number) =>
    setQtyMap((prev) => ({ ...prev, [id]: Math.max(1, val) }));

  const addToCart = (stock: Stock) => {
    const qty = getQty(stock.id);
    setCart((prev) => {
      const existing = prev.find((c) => c.stock.id === stock.id);
      if (existing) {
        return prev.map((c) =>
          c.stock.id === stock.id
            ? { ...c, qty: Math.min(c.qty + qty, stock.quantity) }
            : c
        );
      }
      return [...prev, { stock, qty: Math.min(qty, stock.quantity) }];
    });
  };

  const removeFromCart = (id: number) =>
    setCart((prev) => prev.filter((c) => c.stock.id !== id));

  const updateCartQty = (id: number, val: number) =>
    setCart((prev) =>
      prev.map((c) =>
        c.stock.id === id
          ? { ...c, qty: Math.min(Math.max(1, val), c.stock.quantity) }
          : c
      )
    );

  const cartTotal = cart.reduce((sum, c) => sum + c.stock.price * c.qty, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const handleOrder = async () => {
    if (cart.length === 0) return;
    setOrderLoading(true);
    setOrderError(null);
    setOrderSuccess(null);
    try {
      const products = cart.map((c) => ({ stockId: c.stock.id, quantity: c.qty }));
      const res = await apiCreateCommande(products);
      await apiValidateCommande(res.commande.id);
      setOrderSuccess("✅ Commande passée et validée avec succès !");
      setCart([]);
      setModal(null);
      dispatch(fetchStocks());
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setOrderError(msg || "Erreur lors de la commande.");
    } finally {
      setOrderLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* ── Header ── */}
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.pageTitle}>Catalogue Produits</h1>
          <p style={styles.pageSub}>{items.length} produit{items.length > 1 ? "s" : ""} disponible{items.length > 1 ? "s" : ""}</p>
        </div>
        <div style={styles.topRight}>
          <div style={styles.searchWrap}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un produit…"
              style={styles.searchInput}
            />
          </div>
          <button onClick={() => setModal({ type: "cart" })} style={styles.cartBtn}>
            🛒 Panier
            {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
          </button>
        </div>
      </div>

      {orderSuccess && <div style={styles.successBanner}>{orderSuccess}</div>}
      {orderError && <div style={styles.errorBanner}>⚠️ {orderError}</div>}
      {loading && <p style={styles.stateText}>⏳ Chargement des produits…</p>}
      {error && <p style={{ ...styles.stateText, color: "#ff6b6b" }}>❌ {error}</p>}

      {/* ── Grid produits ── */}
      <div style={styles.grid}>
        {filtered.map((stock) => {
          const inCart = cart.find((c) => c.stock.id === stock.id);
          const outOfStock = stock.quantity === 0;
          const imgUrl = getImageUrl(stock.imageUrl);

          return (
            <div key={stock.id} style={styles.card}>
              <div style={styles.imgWrap} onClick={() => setModal({ type: "detail", stock })}>
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={stock.productName}
                    style={styles.img}
                    onError={(e) => {
                      // Si l'image ne charge pas → montrer le placeholder
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                      const placeholder = target.parentElement?.querySelector(".img-placeholder") as HTMLElement;
                      if (placeholder) placeholder.style.display = "flex";
                    }}
                  />
                ) : null}
                <div
                  className="img-placeholder"
                  style={{ ...styles.imgPlaceholder, display: imgUrl ? "none" : "flex" }}
                >
                  📦
                </div>
                {outOfStock && <div style={styles.outBadge}>Rupture</div>}
                {inCart && <div style={styles.inCartBadge}>✓ Dans le panier</div>}
              </div>

              <div style={styles.cardBody}>
                <h3 style={styles.productName} onClick={() => setModal({ type: "detail", stock })}>
                  {stock.productName}
                </h3>
                <div style={styles.metaRow}>
                  <span style={styles.price}>{stock.price.toFixed(2)} €</span>
                  <span style={{ ...styles.stockBadge, ...(outOfStock ? styles.stockOut : styles.stockIn) }}>
                    {outOfStock ? "Épuisé" : `${stock.quantity} en stock`}
                  </span>
                </div>
                {!outOfStock && (
                  <div style={styles.actionRow}>
                    <div style={styles.qtyControl}>
                      <button onClick={() => setQty(stock.id, getQty(stock.id) - 1)} style={styles.qtyBtn}>−</button>
                      <span style={styles.qtyVal}>{getQty(stock.id)}</span>
                      <button onClick={() => setQty(stock.id, Math.min(getQty(stock.id) + 1, stock.quantity))} style={styles.qtyBtn}>+</button>
                    </div>
                    <button onClick={() => addToCart(stock)} style={styles.addBtn}>🛒 Ajouter</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && !loading && (
        <div style={styles.empty}>
          <span style={{ fontSize: 48 }}>🔍</span>
          <p>Aucun produit trouvé</p>
        </div>
      )}

      {/* ════════ MODAL DÉTAIL ════════ */}
      {modal?.type === "detail" && (
        <div style={styles.overlay} onClick={() => setModal(null)}>
          <div style={styles.modalBox} onClick={(e) => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setModal(null)}>✕</button>
            <div style={styles.detailLayout}>
              <div style={styles.detailImgWrap}>
                {getImageUrl(modal.stock.imageUrl) ? (
                  <img
                    src={getImageUrl(modal.stock.imageUrl)!}
                    alt={modal.stock.productName}
                    style={styles.detailImg}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                ) : (
                  <div style={{ ...styles.imgPlaceholder, height: 260, fontSize: 64 }}>📦</div>
                )}
              </div>
              <div style={styles.detailInfo}>
                <h2 style={styles.detailTitle}>{modal.stock.productName}</h2>
                <div style={styles.detailPrice}>{modal.stock.price.toFixed(2)} €</div>
                <div style={styles.detailMeta}>
                  <div style={styles.metaItem}>
                    <span style={styles.metaKey}>Stock disponible</span>
                    <span style={styles.metaVal}>{modal.stock.quantity} unités</span>
                  </div>
                  <div style={styles.metaItem}>
                    <span style={styles.metaKey}>Référence</span>
                    <span style={styles.metaVal}>#{modal.stock.id}</span>
                  </div>
                  <div style={styles.metaItem}>
                    <span style={styles.metaKey}>Ajouté le</span>
                    <span style={styles.metaVal}>{new Date(modal.stock.date).toLocaleDateString("fr-FR")}</span>
                  </div>
                </div>
                {modal.stock.quantity > 0 && (
                  <>
                    <div style={styles.detailQtyRow}>
                      <label style={styles.label}>Quantité :</label>
                      <div style={styles.qtyControl}>
                        <button onClick={() => setQty(modal.stock.id, getQty(modal.stock.id) - 1)} style={styles.qtyBtn}>−</button>
                        <span style={styles.qtyVal}>{getQty(modal.stock.id)}</span>
                        <button onClick={() => setQty(modal.stock.id, Math.min(getQty(modal.stock.id) + 1, modal.stock.quantity))} style={styles.qtyBtn}>+</button>
                      </div>
                    </div>
                    <button onClick={() => { addToCart(modal.stock); setModal(null); }} style={styles.detailAddBtn}>
                      🛒 Ajouter au panier — {(modal.stock.price * getQty(modal.stock.id)).toFixed(2)} €
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════ MODAL PANIER ════════ */}
      {modal?.type === "cart" && (
        <div style={styles.overlay} onClick={() => setModal(null)}>
          <div style={{ ...styles.modalBox, maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setModal(null)}>✕</button>
            <h2 style={styles.detailTitle}>🛒 Mon Panier</h2>
            {cart.length === 0 ? (
              <div style={styles.emptyCart}>
                <span style={{ fontSize: 48 }}>🛒</span>
                <p>Votre panier est vide</p>
              </div>
            ) : (
              <>
                <div style={styles.cartList}>
                  {cart.map((item) => (
                    <div key={item.stock.id} style={styles.cartItem}>
                      <div style={styles.cartItemInfo}>
                        <p style={styles.cartItemName}>{item.stock.productName}</p>
                        <p style={styles.cartItemPrice}>{item.stock.price.toFixed(2)} € / unité</p>
                      </div>
                      <div style={styles.cartItemActions}>
                        <div style={styles.qtyControl}>
                          <button onClick={() => updateCartQty(item.stock.id, item.qty - 1)} style={styles.qtyBtn}>−</button>
                          <span style={styles.qtyVal}>{item.qty}</span>
                          <button onClick={() => updateCartQty(item.stock.id, item.qty + 1)} style={styles.qtyBtn}>+</button>
                        </div>
                        <span style={styles.cartItemTotal}>{(item.stock.price * item.qty).toFixed(2)} €</span>
                        <button onClick={() => removeFromCart(item.stock.id)} style={styles.removeBtn}>🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={styles.cartFooter}>
                  <div style={styles.cartTotal}>
                    <span>Total</span>
                    <span style={styles.cartTotalAmt}>{cartTotal.toFixed(2)} €</span>
                  </div>
                  {orderError && <div style={{ ...styles.errorBanner, marginBottom: 12 }}>⚠️ {orderError}</div>}
                  <button onClick={handleOrder} disabled={orderLoading} style={styles.orderBtn}>
                    {orderLoading ? "⏳ Traitement…" : "✅ Passer la commande"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "28px 32px", minHeight: "100vh", background: "#0d0d1a", fontFamily: "'Georgia', serif", color: "#fff" },
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 },
  pageTitle: { margin: 0, fontSize: 28, fontWeight: 700, color: "#fff" },
  pageSub: { margin: "4px 0 0", color: "rgba(255,255,255,0.4)", fontSize: 14 },
  topRight: { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" },
  searchWrap: { display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 16px" },
  searchIcon: { fontSize: 16 },
  searchInput: { background: "transparent", border: "none", outline: "none", color: "#fff", fontSize: 14, width: 200, fontFamily: "inherit" },
  cartBtn: { position: "relative", padding: "10px 20px", borderRadius: 12, background: "linear-gradient(135deg,#7c4dff,#e040fb)", border: "none", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 },
  cartBadge: { position: "absolute", top: -8, right: -8, background: "#ff4081", color: "#fff", borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 },
  successBanner: { background: "rgba(76,175,80,0.15)", border: "1px solid rgba(76,175,80,0.4)", borderRadius: 12, padding: "14px 20px", marginBottom: 24, color: "#81c784", fontWeight: 600 },
  errorBanner: { background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.3)", borderRadius: 12, padding: "14px 20px", marginBottom: 24, color: "#ff8a8a" },
  stateText: { textAlign: "center", color: "rgba(255,255,255,0.5)", padding: "60px 0", fontSize: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 },
  card: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, overflow: "hidden" },
  imgWrap: { position: "relative", height: 180, cursor: "pointer", background: "rgba(255,255,255,0.03)", overflow: "hidden" },
  img: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  imgPlaceholder: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center", fontSize: 48, background: "rgba(124,77,255,0.08)", position: "absolute", inset: 0 },
  outBadge: { position: "absolute", top: 10, right: 10, background: "rgba(255,80,80,0.85)", color: "#fff", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700 },
  inCartBadge: { position: "absolute", bottom: 10, left: 10, background: "rgba(76,175,80,0.85)", color: "#fff", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700 },
  cardBody: { padding: "16px 18px 20px" },
  productName: { margin: "0 0 10px", fontSize: 16, fontWeight: 700, color: "#fff", cursor: "pointer", lineHeight: 1.3 },
  metaRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  price: { fontSize: 20, fontWeight: 700, color: "#e040fb" },
  stockBadge: { fontSize: 11, fontWeight: 600, borderRadius: 6, padding: "3px 8px" },
  stockIn: { background: "rgba(76,175,80,0.15)", color: "#81c784" },
  stockOut: { background: "rgba(255,80,80,0.15)", color: "#ff8a8a" },
  actionRow: { display: "flex", gap: 10, alignItems: "center" },
  qtyControl: { display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.07)", borderRadius: 10, padding: "6px 12px" },
  qtyBtn: { background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", lineHeight: 1, padding: "0 2px" },
  qtyVal: { fontSize: 15, fontWeight: 700, minWidth: 24, textAlign: "center" },
  addBtn: { flex: 1, padding: "10px 14px", borderRadius: 10, background: "linear-gradient(135deg,#7c4dff,#e040fb)", border: "none", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" },
  empty: { textAlign: "center", color: "rgba(255,255,255,0.4)", padding: "80px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)", padding: 20 },
  modalBox: { background: "#141428", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: "36px", width: "100%", maxWidth: 720, maxHeight: "90vh", overflowY: "auto", position: "relative", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" },
  closeBtn: { position: "absolute", top: 16, right: 20, background: "rgba(255,255,255,0.08)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" },
  detailLayout: { display: "flex", gap: 32, flexWrap: "wrap" },
  detailImgWrap: { flex: "0 0 280px", borderRadius: 16, overflow: "hidden", background: "rgba(255,255,255,0.03)" },
  detailImg: { width: "100%", height: 260, objectFit: "cover", display: "block" },
  detailInfo: { flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 16 },
  detailTitle: { margin: 0, fontSize: 24, fontWeight: 700, color: "#fff" },
  detailPrice: { fontSize: 32, fontWeight: 700, color: "#e040fb" },
  detailMeta: { display: "flex", flexDirection: "column", gap: 10 },
  metaItem: { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  metaKey: { color: "rgba(255,255,255,0.4)", fontSize: 13 },
  metaVal: { color: "#fff", fontWeight: 600, fontSize: 13 },
  label: { fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.5)", letterSpacing: 1, textTransform: "uppercase" },
  detailQtyRow: { display: "flex", alignItems: "center", gap: 16 },
  detailAddBtn: { padding: "14px 20px", borderRadius: 12, background: "linear-gradient(135deg,#7c4dff,#e040fb)", border: "none", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 24px rgba(124,77,255,0.3)" },
  emptyCart: { textAlign: "center", color: "rgba(255,255,255,0.4)", padding: "40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  cartList: { display: "flex", flexDirection: "column", gap: 12, marginTop: 20, marginBottom: 20 },
  cartItem: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "14px 16px", gap: 12, flexWrap: "wrap" },
  cartItemInfo: { flex: 1 },
  cartItemName: { margin: 0, fontWeight: 700, color: "#fff", fontSize: 14 },
  cartItemPrice: { margin: "4px 0 0", color: "rgba(255,255,255,0.4)", fontSize: 12 },
  cartItemActions: { display: "flex", alignItems: "center", gap: 12 },
  cartItemTotal: { fontWeight: 700, color: "#e040fb", minWidth: 60, textAlign: "right" },
  removeBtn: { background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.2)", color: "#ff8a8a", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 14 },
  cartFooter: { borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 20 },
  cartTotal: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, fontSize: 16, color: "rgba(255,255,255,0.7)" },
  cartTotalAmt: { fontSize: 28, fontWeight: 700, color: "#fff" },
  orderBtn: { width: "100%", padding: "16px", borderRadius: 12, background: "linear-gradient(135deg,#00c853,#69f0ae)", border: "none", color: "#0d0d1a", fontSize: 16, fontWeight: 800, cursor: "pointer", boxShadow: "0 8px 24px rgba(0,200,83,0.3)" },
};
