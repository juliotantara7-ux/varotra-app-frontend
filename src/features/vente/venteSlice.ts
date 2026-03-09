import { createSlice, createAsyncThunk, type PayloadAction, } from "@reduxjs/toolkit";
import { createVenteApi, fetchVentesApi } from "./venteApi";

export interface Vente {
  id: number;
  userId: number;
  totalPrice: number;
  date: string;
}

interface VenteState {
  items: Vente[];
  loading: boolean;
  error: string | null;
}

const initialState: VenteState = {
  items: [],
  loading: false,
  error: null,
};

export const createVente = createAsyncThunk<
  { vente: Vente; totalPrice: number },
  { stockId: number; quantity: number }[],
  { rejectValue: string }
>("ventes/create", async (products, { rejectWithValue }) => {
  try {
    return await createVenteApi(products);
  } catch {
    return rejectWithValue("Erreur création vente");
  }
});

export const fetchVentes = createAsyncThunk<Vente[], void, { rejectValue: string }>(
  "ventes/list",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchVentesApi();
    } catch {
      return rejectWithValue("Erreur récupération ventes");
    }
  }
);

const venteSlice = createSlice({
  name: "ventes",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createVente.fulfilled, (state, action: PayloadAction<{ vente: Vente; totalPrice: number }>) => {
        state.items.push(action.payload.vente);
      })
      .addCase(fetchVentes.fulfilled, (state, action: PayloadAction<Vente[]>) => {
        state.items = action.payload;
      });
  },
});

export default venteSlice.reducer;
