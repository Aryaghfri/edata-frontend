import api from "./api";

// Ambil ringkasan dashboard
export async function fetchDashboardSummary(token) {
  const res = await api.get("/dashboard", {
    headers: { Authorization: `Bearer ${token}` }
  });

  // mapping agar sesuai dengan Dashboard.jsx
  return {
    total: res.data.data.total_kegiatan,
    sosialisasi: res.data.data.total_sosialisasi,
    pembinaan: res.data.data.total_pembinaan
  };
}

// Ambil statistik per tahun
export async function fetchDashboardStatistik(token) {
  const res = await api.get("/dashboard/statistik", {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data; // [{tahun:2022, total:10}, ...]
}
