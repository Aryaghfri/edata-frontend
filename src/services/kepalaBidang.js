// src/services/kepalaBidang.js
import api from "./api";

function authHeader(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

// === Ambil semua kegiatan untuk verifikasi
export async function kbDaftarKegiatan(token) {
  const res = await api.get("/verifikasi/kegiatan", authHeader(token));
  return res.data;
}

// === Ambil dokumen dalam 1 kegiatan
export async function kbDaftarDokumenKegiatan(token, idKegiatan) {
  const res = await api.get(
    `/verifikasi/kegiatan/${idKegiatan}/dokumen`,
    authHeader(token)
  );
  return res.data;
}

// === Verifikasi dokumen per item (status: 2=disetujui, 3=ditolak)
export async function kbVerifikasiDokumen(token, idDokumen, status) {
  const res = await api.post(
    `/verifikasi/dokumen/${idDokumen}`,
    { status },
    authHeader(token)
  );
  return res.data;
}

// === Verifikasi kegiatan (status: 2|3, catatan opsional)
export async function kbVerifikasiKegiatan(token, idKegiatan, status, catatan) {
  const res = await api.post(
    `/verifikasi/kegiatan/${idKegiatan}`,
    { status, catatan },
    authHeader(token)
  );
  return res.data;
}

// === Ubah publikasi kegiatan (publikasi: 0|1)
export async function kbUpdatePublikasi(token, idKegiatan, publikasi) {
  const res = await api.put(
    `/publikasi/kegiatan/${idKegiatan}`,
    { publikasi },
    authHeader(token)
  );
  return res.data;
}

// === Search kegiatan (POST body: {keyword})
export async function kbSearchKegiatan(token, keyword) {
  const res = await api.post(
    `/verifikasi/kegiatan/search`,
    { keyword },
    authHeader(token)
  );
  // backend-mu mengembalikan { status, data: [...] }
  return res.data?.data ?? res.data;
}
