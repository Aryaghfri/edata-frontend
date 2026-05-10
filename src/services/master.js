// services/master.js
import api from "./api";

export async function fetchSkpd(token) {
  const res = await api.get("/master/skpd", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function fetchJenisKegiatan(token) {
  const res = await api.get("/master/jenis-kegiatan", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function fetchJenisDokumen(token) {
  const res = await api.get("/master/jenis-dokumen", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}
