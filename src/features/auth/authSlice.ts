import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";
import { AxiosError } from "axios";
import { apiLogin, apiLogout } from "./authAPI";


/* ================= TYPES ================= */

interface JwtPayload {
  exp: number;
  role: string;
  username: string;
  id: string;
}

interface AuthState {
  token: string | null;
  role: string | null;
  username: string | null;
  expiresAt: number | null;
  loading: boolean;
  error: string | null;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginErrorResponse {
  message: string;
}

/* ================= INITIAL STATE ================= */

const initialState: AuthState = {
  token: null,
  role: null,
  username: null,
  expiresAt: null,
  loading: false,
  error: null,
};

/* ================= LOGIN ================= */

export const loginUser = createAsyncThunk<
  { token: string; role: string; username: string; expiresAt: number },
  LoginCredentials,
  { rejectValue: string }
>("auth/loginUser", async (credentials, { rejectWithValue }) => {
  try {
    const token = await apiLogin(credentials.email, credentials.password);

    const decoded = jwtDecode<JwtPayload>(token);
    const expiresAt = decoded.exp * 1000;

    localStorage.setItem("token", token);
    localStorage.setItem("role", decoded.role);
    localStorage.setItem("username", decoded.username);
    localStorage.setItem("expiresAt", expiresAt.toString());

    return {
      token,
      role: decoded.role,
      username: decoded.username,
      expiresAt,
    };
  } catch (error) {
    const axiosError = error as AxiosError<LoginErrorResponse>;

    return rejectWithValue(
      axiosError.response?.data.message || "Erreur de connexion"
    );
  }
});

/* ================= LOGOUT ================= */

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  await apiLogout();
  localStorage.clear();
});

/* ================= SLICE ================= */

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loadToken: (state) => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      const username = localStorage.getItem("username");
      const expiresAt = localStorage.getItem("expiresAt");

      if (token && expiresAt && Date.now() < Number(expiresAt)) {
        state.token = token;
        state.role = role;
        state.username = username;
        state.expiresAt = Number(expiresAt);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (
          state,
          action: PayloadAction<{
            token: string;
            role: string;
            username: string;
            expiresAt: number;
          }>
        ) => {
          state.loading = false;
          state.token = action.payload.token;
          state.role = action.payload.role;
          state.username = action.payload.username;
          state.expiresAt = action.payload.expiresAt;
        }
      )
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Erreur inconnue";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.role = null;
        state.username = null;
        state.expiresAt = null;
      });
  },
});

export const { loadToken } = authSlice.actions;
export default authSlice.reducer;