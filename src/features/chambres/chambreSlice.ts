// src/features/chambres/chambreSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { createChambre, type ChambrePayload, type ChambreResponse } from "./chambreAPI";

// ===============================
// 🌟 State
// ===============================
interface ChambreState {
  chambres: ChambreResponse[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: ChambreState = {
  chambres: [],
  loading: false,
  error: null,
  successMessage: null,
};

// ===============================
// 🌟 Thunks
// ===============================

// 🔹 Ajouter une chambre (admin uniquement)
export const addChambre = createAsyncThunk<
  ChambreResponse,
  { payload: ChambrePayload; token: string },
  { rejectValue: string }
>("chambres/add", async ({ payload, token }, { rejectWithValue }) => {
  try {
    return await createChambre(payload, token);
  } catch (err) {
    if (err instanceof Error) {
      return rejectWithValue(err.message);
    }
    return rejectWithValue("Erreur inconnue");
  }
});

// ===============================
// 🌟 Slice
// ===============================
const chambreSlice = createSlice({
  name: "chambres",
  initialState,
  reducers: {
    clearSuccessMessage(state) {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addChambre.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(addChambre.fulfilled, (state, action: PayloadAction<ChambreResponse>) => {
        state.loading = false;
        state.chambres.push(action.payload);
        // ✅ message de confirmation avec numéro et type
        state.successMessage = `✅ Chambre ${action.payload.numero} (${action.payload.type_chambre.nom}) créée avec succès !`;
      })
      .addCase(addChambre.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Erreur inconnue";
        state.successMessage = null;
      });
  },
});

export const { clearSuccessMessage } = chambreSlice.actions;
export default chambreSlice.reducer;
