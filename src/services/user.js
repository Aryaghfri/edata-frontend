// src/services/user.js
import api from "./api";

// Ambil user login
export async function fetchUser(token) {
  const res = await api.get("/user", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

// Ubah password
export async function changePassword(token, payload) {
  const res = await api.post("/change-password", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}
