// src/pages/CreateProductPage.tsx
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createStock, clearMessages } from "../features/stock/stockSlice1";
import type { AppDispatch, RootState } from "../store";
import "../styles/CreateProductPage.css";

const CreateProductPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, successMessage } = useSelector((state: RootState) => state.stocks);

  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState<number>(0);
  const [price, setPrice] = useState<number>(0);
  const [image, setImage] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("productName", productName);
    formData.append("quantity", quantity.toString());
    formData.append("price", price.toString());
    if (image) formData.append("image", image);

    dispatch(createStock(formData));
    setProductName("");
    setQuantity(0);
    setPrice(0);
    setImage(null);
  };

  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => {
        dispatch(clearMessages());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error, dispatch]);

  return (
    <div className="create-product-page">
      <h1>Créer un nouveau produit</h1>

      {/* ✅ Messages */}
      {loading && <p className="loading">⏳ Création en cours...</p>}
      {successMessage && <p className="success">{successMessage}</p>}
      {error && <p className="error">{error}</p>}

      <form className="product-form" onSubmit={handleSubmit}>
        <label>Nom du produit</label>
        <input
          type="text"
          placeholder="Ex: Ordinateur portable"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          required
        />

        <label>Quantité</label>
        <input
          type="number"
          placeholder="Ex: 10"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          required
        />

        <label>Prix (en Ariary)</label>
        <input
          type="number"
          placeholder="Ex: 2500000 Ar"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          required
        />

        <label>Image du produit</label>
        <input type="file" onChange={(e) => setImage(e.target.files?.[0] || null)} />

        <button type="submit" disabled={loading}>
          Ajouter le produit
        </button>
      </form>
    </div>
  );
};

export default CreateProductPage;
