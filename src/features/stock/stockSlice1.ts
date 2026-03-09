// src/features/stock/stockSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import {
  apiCreateStock,
  apiListStocks,
  apiDeleteStock,
  apiUpdateStock,
  apiSearchStocks,
} from "./stockApi";

export interface Stock {
  id: number;
  productName: string;
  quantity: number;
  price: number;
  imageUrl?: string;
  date: string;
}

export interface CartItem {
  stock: Stock;
  qty: number;
}

interface StockState {
  items: Stock[];
  searchResults: Stock[] | null; // null = pas de recherche active
  cart: CartItem[];
  loading: boolean;
  searchLoading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: StockState = {
  items: [],
  searchResults: null,
  cart: [],
  loading: false,
  searchLoading: false,
  error: null,
  successMessage: null,
};

// ─── Thunks ───────────────────────────────────────────

export const fetchStocks = createAsyncThunk("stocks/fetch", async () => {
  return await apiListStocks();
});

export const createStock = createAsyncThunk("stocks/create", async (formData: FormData) => {
  return await apiCreateStock(formData);
});

export const deleteStock = createAsyncThunk("stocks/delete", async (id: number) => {
  return await apiDeleteStock(id);
});

export const updateStock = createAsyncThunk(
  "stocks/update",
  async ({ id, formData }: { id: number; formData: FormData }) => {
    return await apiUpdateStock(id, formData);
  }
);

export const searchStocks = createAsyncThunk("stocks/search", async (name: string) => {
  return await apiSearchStocks(name);
});

// ─── Slice ────────────────────────────────────────────

const stockSlice = createSlice({
  name: "stocks",
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    clearSearch: (state) => {
      state.searchResults = null;
    },

    // ── Panier ──
    addToCart: (state, action: PayloadAction<{ stock: Stock; qty: number }>) => {
      const { stock, qty } = action.payload;
      const existing = state.cart.find((c) => c.stock.id === stock.id);
      if (existing) {
        existing.qty = Math.min(existing.qty + qty, stock.quantity);
      } else {
        state.cart.push({ stock, qty: Math.min(qty, stock.quantity) });
      }
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.cart = state.cart.filter((c) => c.stock.id !== action.payload);
    },
    updateCartQty: (state, action: PayloadAction<{ id: number; qty: number }>) => {
      const item = state.cart.find((c) => c.stock.id === action.payload.id);
      if (item) {
        item.qty = Math.min(Math.max(1, action.payload.qty), item.stock.quantity);
      }
    },
    clearCart: (state) => {
      state.cart = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchStocks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStocks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchStocks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Erreur lors du chargement";
      })
      // Create
      .addCase(createStock.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.successMessage = "✅ Produit ajouté avec succès";
      })
      // Delete
      .addCase(deleteStock.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.meta.arg);
        state.successMessage = "✅ Produit supprimé avec succès";
      })
      // Update
      .addCase(updateStock.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        state.successMessage = "✅ Produit modifié avec succès";
      })
      // Search
      .addCase(searchStocks.pending, (state) => {
        state.searchLoading = true;
      })
      .addCase(searchStocks.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchStocks.rejected, (state) => {
        state.searchLoading = false;
        state.searchResults = [];
      });
  },
});

export const { clearMessages, clearSearch, addToCart, removeFromCart, updateCartQty, clearCart } =
  stockSlice.actions;
export default stockSlice.reducer;
