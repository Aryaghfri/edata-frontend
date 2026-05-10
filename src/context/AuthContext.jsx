import { createContext, useContext, useEffect, useState } from "react";
import {
  loginService,
  logoutService,
  getUserService,
} from "../services/auth";
import api from "../services/api"; // axios instance

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // 🔹 Pasang token di axios header setiap kali berubah
  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // 🔹 Ambil data user kalau ada token
  useEffect(() => {
    async function fetchUser() {
      if (token) {
        try {
          const res = await getUserService(token);
          setUser(res); // res = data user dari backend
        } catch (err) {
          console.error("Gagal ambil user:", err);
          // reset token kalau invalid
          setToken(null);
          setUser(null);
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    }
    fetchUser();
  }, [token]);

  // 🔹 LOGIN
  async function login({ username, password, captcha_key, captcha }) {
    try {
      const res = await loginService({ username, password, captcha_key, captcha });

      if (res?.token) {
        setToken(res.token);
        localStorage.setItem("token", res.token);
        setUser(res.user); // simpan user { id, username, role }
        api.defaults.headers.common["Authorization"] = `Bearer ${res.token}`;
      }

      return res;
    } catch (err) {
      console.error("Login gagal:", err.response?.data || err.message);
      throw err; // lempar ke komponen supaya bisa ditangani
    }
  }

  // 🔹 LOGOUT
  async function logout() {
    try {
      await logoutService();
    } catch (err) {
      console.error("Logout error:", err.response?.data || err.message);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem("token");
      delete api.defaults.headers.common["Authorization"];
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
