import { createSlice, type PayloadAction, } from "@reduxjs/toolkit";

interface CartItem {
  id: number;
  designation: string;
  quantity: number;
  priceU: number;
  priceTotal: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{ id: number; designation: string; quantity: number; priceU: number }>
    ) => {
      const { id, designation, quantity, priceU } = action.payload;
      const existing = state.items.find((item) => item.id === id);

      if (existing) {
        existing.quantity += quantity;
        existing.priceTotal = existing.quantity * existing.priceU;
      } else {
        state.items.push({
          id,
          designation,
          quantity,
          priceU,
          priceTotal: quantity * priceU,
        });
      }
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
