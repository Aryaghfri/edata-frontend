// src/services/superadmin.js
import api from "./api";

function authHeader(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

// Helper: backend kamu kadang mengembalikan { status, data: [...] }
function dataOrArray(res) {
  return res?.data?.data ?? res?.data;
}

/* ===========================
 *          AKUN
 * ===========================*/

// GET /akun  (list akun)
export async function saListAkun(token) {
  const res = await api.get("/akun", authHeader(token));
  return dataOrArray(res) ?? [];
}

// POST /akun  (buat akun baru)
// payload: { username, idPeran, idPegawai }
export async function saCreateAkun(token, payload) {
  const res = await api.post("/akun", payload, authHeader(token));
  // backend: { status, message, username, password_default, data }
  return res.data;
}

// PUT /akun/{id}  (update akun)
// payload (opsional): { username?, password?, idPeran?, idPegawai? }
export async function saUpdateAkun(token, idAkun, payload) {
  const res = await api.put(`/akun/${idAkun}`, payload, authHeader(token));
  return res.data;
}

// DELETE /akun/{id}
export async function saDeleteAkun(token, idAkun) {
  const res = await api.delete(`/akun/${idAkun}`, authHeader(token));
  return res.data;
}

/* ===========================
 *          SKPD
 * ===========================*/

// GET /master/skpd
export async function saListSkpd(token) {
  const res = await api.get("/master/skpd", authHeader(token));
  return dataOrArray(res) ?? [];
}

// POST /master/skpd
export async function saCreateSkpd(token, payload) {
  const res = await api.post("/master/skpd", payload, authHeader(token));
  return res.data;
}

// PUT /master/skpd/{id}
export async function saUpdateSkpd(token, idSKPD, payload) {
  const res = await api.put(`/master/skpd/${idSKPD}`, payload, authHeader(token));
  return res.data;
}

// DELETE /master/skpd/{id}
export async function saDeleteSkpd(token, idSKPD) {
  const res = await api.delete(`/master/skpd/${idSKPD}`, authHeader(token));
  return res.data;
}

/* ===========================
 *          PEGAWAI
 * ===========================*/

// GET /master/pegawai
export async function saListPegawai(token) {
  const res = await api.get("/master/pegawai", authHeader(token));
  return dataOrArray(res) ?? [];
}

// POST /master/pegawai
// payload mengikuti migration kamu (idSKPD, NIP, nama_pegawai, dst.)
export async function saCreatePegawai(token, payload) {
  const res = await api.post("/master/pegawai", payload, authHeader(token));
  return res.data;
}

// PUT /master/pegawai/{id}
export async function saUpdatePegawai(token, idPegawai, payload) {
  const res = await api.put(`/master/pegawai/${idPegawai}`, payload, authHeader(token));
  return res.data;
}

// DELETE /master/pegawai/{id}
export async function saDeletePegawai(token, idPegawai) {
  const res = await api.delete(`/master/pegawai/${idPegawai}`, authHeader(token));
  return res.data;
}

/* ===========================
 *        MASTER DATA
 * ===========================*/

// GET /master/peran
export async function saListPeran(token) {
  const res = await api.get("/master/peran", authHeader(token));
  return dataOrArray(res) ?? [];
}

// GET /master/jenis-kegiatan
export async function saListJenisKegiatan(token) {
  const res = await api.get("/master/jenis-kegiatan", authHeader(token));
  return dataOrArray(res) ?? [];
}

// GET /master/jenis-dokumen
export async function saListJenisDokumen(token) {
  const res = await api.get("/master/jenis-dokumen", authHeader(token));
  return dataOrArray(res) ?? [];
}
