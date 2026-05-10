// src/routes/ProtectedRoute.jsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Normalisasi: lower, hapus spasi & underscore → "super admin" | "super_admin" → "superadmin"
const norm = (s) => String(s ?? "").toLowerCase().replace(/[\s_]+/g, "");

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { token, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null; // bisa diganti spinner

  // Belum login → ke /login
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Jika tidak ada pembatasan role, kasih lewat
  if (!allowedRoles.length) return <Outlet />;

  // --- Ambil role user dari beberapa kemungkinan field ---
  const roleFromString =
    user?.peran?.nama_peran ?? // snake_case
    user?.peran?.namaPeran ?? // camelCase
    user?.role ??
    (Array.isArray(user?.roles) ? user.roles[0] : "");

  // Juga siapkan fallback dari idPeran
  const idRoleMap = {
    1: "kepalabidang",
    2: "operator",
    3: "timdokumentasi",
    4: "superadmin",
  };
  const roleFromId = idRoleMap?.[user?.idPeran];

  const userRole = norm(roleFromString) || roleFromId || "";

  const allow = allowedRoles.map(norm);
  const ok = allow.includes(userRole);

  if (!ok) {
    // Kalau tidak punya akses: arahkan ke halaman info atau ke dashboard
    // Bila kamu sudah punya halaman 403, ubah ke "/forbidden"
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
