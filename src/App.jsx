// src/App.jsx
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import AppLayout from "./layout/AppLayout";

// umum
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profil from "./pages/Profil";

// operator
import InputKegiatan from "./pages/InputKegiatan";
import TambahKegiatan from "./pages/TambahKegiatan";
import DetailKegiatan from "./pages/DetailKegiatan";
import EditKegiatan from "./pages/EditKegiatan";

// tim dokumentasi
import InputKegiatanDokumentasi from "./pages/InputKegiatanDokumentasi";
import UnggahDokumen from "./pages/UnggahDokumen";

// kepala bidang
import KepalaBidang from "./pages/KepalaBidang";

// ===== super admin (baru) =====
import SuperAdmin from "./pages/SuperAdmin";        // Kelola Akun
import MasterSkpd from "./pages/MasterSkpd";        // CRUD SKPD
import MasterPegawai from "./pages/MasterPegawai";  // CRUD Pegawai
import MasterData from "./pages/MasterData";        // Read-only master data

export default function App() {
  return (
    <Routes>
      {/* Halaman login */}
      <Route path="/login" element={<Login />} />

      {/* Route yang butuh login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Dashboard */}
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* khusus operator */}
          <Route element={<ProtectedRoute allowedRoles={['operator']} />}>
            <Route path="kegiatan" element={<InputKegiatan />} />
            <Route path="kegiatan/tambah" element={<TambahKegiatan />} />
            <Route path="kegiatan/:id" element={<DetailKegiatan />} />
            <Route path="kegiatan/:id/edit" element={<EditKegiatan />} />
          </Route>

          {/* khusus tim dokumentasi */}
          <Route element={<ProtectedRoute allowedRoles={['tim dokumentasi']} />}>
            <Route path="dokumentasi" element={<InputKegiatanDokumentasi />} />
            <Route path="dokumentasi/:id/unggah" element={<UnggahDokumen />} />
          </Route>

          {/* khusus kepala bidang */}
          <Route element={<ProtectedRoute allowedRoles={['kepala bidang']} />}>
            <Route path="kepala-bidang" element={<KepalaBidang />} />
          </Route>

          {/* ===== khusus super admin ===== */}
          <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
            <Route path="super-admin" element={<SuperAdmin />} />
            <Route path="master/skpd" element={<MasterSkpd />} />
            <Route path="master/pegawai" element={<MasterPegawai />} />
            <Route path="master/data" element={<MasterData />} />
          </Route>

          {/* profil */}
          <Route path="profil" element={<Profil />} />
        </Route>
      </Route>

      {/* fallback → arahkan ke login */}
      <Route path="*" element={<Login />} />
    </Routes>
  );
}
