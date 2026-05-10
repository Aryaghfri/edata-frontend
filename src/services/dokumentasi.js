import api from "./api";

function authHeader(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

// Ambil semua kegiatan untuk tim dokumentasi
export async function fetchKegiatanDok(token) {
  const res = await api.get("/dokumentasi/kegiatan", authHeader(token));
  return res.data;
}

// Cari kegiatan
export async function searchKegiatanDok(token, keyword) {
  const res = await api.get(
    `/dokumentasi/kegiatan/search?keyword=${encodeURIComponent(keyword)}`,
    authHeader(token)
  );
  return res.data;
}

// Ambil detail kegiatan by id
export async function getKegiatanDok(token, idKegiatan) {
  const res = await api.get("/dokumentasi/kegiatan", authHeader(token));
  const kegiatan = res.data?.data?.find((k) => k.idkegiatan == idKegiatan);
  return kegiatan || null;
}

// Ambil dokumen kegiatan
export async function fetchDokumen(token, idKegiatan) {
  const res = await api.get(
    `/kegiatan/${idKegiatan}/dokumen`,
    authHeader(token)
  );
  return res.data;
}

// Upload dokumen baru
export async function uploadDokumen(token, idKegiatan, formData) {
  const res = await api.post(
    `/kegiatan/${idKegiatan}/dokumen`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return res.data;
}

// Update dokumen
export async function updateDokumen(token, id, formData) {
  const res = await api.put(`/dokumen/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

// Hapus dokumen
export async function deleteDokumen(token, id) {
  const res = await api.delete(`/dokumen/${id}`, authHeader(token));
  return res.data;
}

// Submit ke Kabid
export async function submitDokumen(token, idKegiatan) {
  const res = await api.put(
    `/kegiatan/${idKegiatan}/submit`,
    {},
    authHeader(token)
  );
  return res.data;
}
