// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  // Kita pakai Bearer token, BUKAN cookie Sanctum stateful:
  withCredentials: false,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Sisipkan Authorization Bearer <token> ke SEMUA request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.headers?.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// (Opsional) Handler 401/403 global
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401) {
      // Token invalid/expired. Kamu bisa arahkan ke login:
      // localStorage.removeItem("token");
      // window.location.replace("/login");
    } else if (status === 403) {
      // window.location.replace("/forbidden");
    }
    return Promise.reject(err);
  }
);

export default api;
