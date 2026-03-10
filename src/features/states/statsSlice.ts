// src/features/stats/statsSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchCAAll, fetchCAByAnnee } from "./statsApi";
import type { StatsData, CaMensuelItem } from "./statsApi";

// ─── State ────────────────────────────────────────────────
interface StatsState {
  data: StatsData | null;
  caMensuelByYear: CaMensuelItem[];
  selectedYear: number | null;
  loading: boolean;
  loadingYear: boolean;
  error: string | null;
}

const initialState: StatsState = {
  data: null,
  caMensuelByYear: [],
  selectedYear: null,
  loading: false,
  loadingYear: false,
  error: null,
};

// ─── Thunks (utilisent statsApi) ──────────────────────────

export const fetchStatsCA = createAsyncThunk<
  StatsData,
  void,
  { rejectValue: string }
>("stats/fetchCA", async (_, { rejectWithValue }) => {
  try {
    return await fetchCAAll();
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : "Erreur inconnue");
  }
});

export const fetchStatsCAByAnnee = createAsyncThunk<
  { annee: number; caMensuel: CaMensuelItem[] },
  number,
  { rejectValue: string }
>("stats/fetchCAByAnnee", async (annee, { rejectWithValue }) => {
  try {
    const data = await fetchCAByAnnee(annee);
    return { annee: data.annee, caMensuel: data.caMensuel };
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : "Erreur inconnue");
  }
});

// ─── Slice ────────────────────────────────────────────────
const statsSlice = createSlice({
  name: "stats",
  initialState,
  reducers: {
    setSelectedYear(state, action: { payload: number }) {
      state.selectedYear = action.payload;
    },
    resetStats(state) {
      Object.assign(state, initialState);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStatsCA.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStatsCA.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.selectedYear = action.payload.anneeActuelle;
        state.caMensuelByYear = action.payload.caMensuel;
      })
      .addCase(fetchStatsCA.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Erreur lors du chargement";
      })
      .addCase(fetchStatsCAByAnnee.pending, (state) => {
        state.loadingYear = true;
      })
      .addCase(fetchStatsCAByAnnee.fulfilled, (state, action) => {
        state.loadingYear = false;
        state.selectedYear = action.payload.annee;
        state.caMensuelByYear = action.payload.caMensuel;
      })
      .addCase(fetchStatsCAByAnnee.rejected, (state) => {
        state.loadingYear = false;
      });
  },
});

export const { setSelectedYear, resetStats } = statsSlice.actions;
export default statsSlice.reducer;
