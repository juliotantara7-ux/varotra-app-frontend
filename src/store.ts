import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/auth/authSlice";
import stockReducer from "./features/stock/stockSlice1";
import cartReducer from "./features/cart/cartSlice";
import venteReducer from "./features/vente/venteSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    stocks: stockReducer, // ✅ ajout
    cart:cartReducer,
    ventes: venteReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
