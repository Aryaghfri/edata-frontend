// src/services/kegiatan.js
import api from "./api";

// Utility: set header auth sekali biar gak copy-paste
function authHeader(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

// Ambil semua kegiatan (index + pagination)
export async function fetchKegiatan(token, page = 1) {
  try {
    const res = await api.get(`/kegiatan?page=${page}`, authHeader(token));
    return res.data;
  } catch (err) {
    console.error("fetchKegiatan error:", err);
    throw err;
  }
}

// Cari kegiatan
export async function searchKegiatan(token, keyword, page = 1) {
  try {
    const res = await api.get(
      `/kegiatan/search?keyword=${encodeURIComponent(keyword)}&page=${page}`,
      authHeader(token)
    );
    return res.data;
  } catch (err) {
    console.error("searchKegiatan error:", err);
    throw err;
  }
}


// Tambah kegiatan baru
export async function createKegiatan(token, payload) {
  try {
    const res = await api.post(`/kegiatan`, payload, authHeader(token));
    return res.data;
  } catch (err) {
    console.error("createKegiatan error:", err);
    throw err;
  }
}

// Detail kegiatan by ID
export async function getKegiatan(token, id) {
  try {
    const res = await api.get(`/kegiatan/${id}`, authHeader(token));
    return res.data;
  } catch (err) {
    console.error("getKegiatan error:", err);
    throw err;
  }
}

// Update kegiatan
export async function updateKegiatan(token, id, payload) {
  try {
    const res = await api.put(`/kegiatan/${id}`, payload, authHeader(token));
    return res.data;
  } catch (err) {
    console.error("updateKegiatan error:", err);
    throw err;
  }
}

// Hapus kegiatan
export async function deleteKegiatan(token, id) {
  try {
    const res = await api.delete(`/kegiatan/${id}`, authHeader(token));
    return res.data;
  } catch (err) {
    console.error("deleteKegiatan error:", err);
    throw err;
  }
}

// Submit kegiatan ke Tim Dokumentasi
export async function submitKegiatan(token, id) {
  try {
    const res = await api.put(`/kegiatan/${id}/submit`, {}, authHeader(token));
    return res.data;
  } catch (err) {
    console.error("submitKegiatan error:", err);
    throw err;
  }
}
