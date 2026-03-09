import axios from "axios";

// ✅ Base URL propre
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ✅ Instance axios
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

// ================================
// REQUEST INTERCEPTOR
// ================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ================================
// RESPONSE INTERCEPTOR
// ================================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // ✅ Gestion automatique 401
    if (error.response?.status === 401) {
      console.warn("Token expiré ou invalide");

      localStorage.removeItem("token");

      // Rediriger vers login si besoin
      window.location.href = "/login";
    }

    // ✅ Log 404 pour debug
    if (error.response?.status === 404) {
      console.error("Route non trouvée :", error.config?.url);
    }

    return Promise.reject(error);
  }
);