// src/pages/SuperAdmin.jsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Swal from "sweetalert2";
import { FaUserShield, FaPlus, FaTrash, FaSync, FaSearch } from "react-icons/fa";
import "../styles/sa.css";

// helper aman untuk {data: [...] } / {data:{data:[...]}} / [...]
const toArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export default function SuperAdmin() {
  const { token } = useAuth();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  // master
  const [skpd, setSkpd] = useState([]);
  const [pegawai, setPegawai] = useState([]);
  const [peran, setPeran] = useState([]);

  // akun
  const [akun, setAkun] = useState([]);
  const [loading, setLoading] = useState(true);

  // wizard
  const [selectedSkpd, setSelectedSkpd] = useState("");
  const [selectedPegawai, setSelectedPegawai] = useState("");
  const [selectedPeran, setSelectedPeran] = useState("");
  const [username, setUsername] = useState("");
  const [saving, setSaving] = useState(false);
  const [infoPassword, setInfoPassword] = useState("");
  const [error, setError] = useState("");

  // filter list akun
  const [q, setQ] = useState("");
  const [filterPeran, setFilterPeran] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [a, s, p, r] = await Promise.all([
        api.get("/akun", { headers }),
        api.get("/master/skpd", { headers }),
        api.get("/master/pegawai", { headers }),
        api.get("/master/peran", { headers }),
      ]);
      setAkun(toArray(a));
      setSkpd(toArray(s));
      setPegawai(toArray(p));
      setPeran(toArray(r));
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Gagal memuat data Super Admin", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pegawaiBySkpd = useMemo(
    () => (selectedSkpd ? pegawai.filter((x) => String(x.idSKPD) === String(selectedSkpd)) : []),
    [pegawai, selectedSkpd]
  );

  const filteredAkun = useMemo(() => {
    let rows = [...akun];
    if (q) {
      const qq = q.toLowerCase();
      rows = rows.filter((r) => {
        const u = (r.username || "").toLowerCase();
        const p = (r.peran?.nama_peran || r.peran?.namaPeran || "").toLowerCase();
        const n = (r.pegawai?.nama_pegawai || r.pegawai?.nama || "").toLowerCase();
        const s = (r.pegawai?.skpd?.nama_skpd || r.pegawai?.skpd?.kode_skpd || "").toLowerCase();
        return u.includes(qq) || p.includes(qq) || n.includes(qq) || s.includes(qq);
      });
    }
    if (filterPeran) {
      rows = rows.filter(
        (r) =>
          (r.peran?.nama_peran || r.peran?.namaPeran || "")
            .toString()
            .toLowerCase() === filterPeran
      );
    }
    return rows;
  }, [akun, q, filterPeran]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setInfoPassword("");
    try {
      const payload = {
        username,
        idPeran: Number(selectedPeran),
        idPegawai: Number(selectedPegawai),
      };
      const res = await api.post("/akun", payload, { headers });
      await loadAll();
      setSelectedSkpd(""); setSelectedPegawai(""); setSelectedPeran(""); setUsername("");
      const pass = res?.data?.password_default || res?.password_default || "";
      setInfoPassword(pass ? `Akun dibuat. Password default: ${pass}` : "Akun berhasil dibuat.");
      Swal.fire("Berhasil", "Akun berhasil dibuat", "success");
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || "Gagal membuat akun";
      setError(msg);
      Swal.fire("Error", msg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    const ok = await Swal.fire({
      title: "Hapus akun?",
      text: `Username: ${row.username}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });
    if (!ok.isConfirmed) return;
    try {
      await api.delete(`/akun/${row.idAkun}`, { headers });
      await loadAll();
      Swal.fire("Berhasil", "Akun dihapus", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Gagal menghapus akun", "error");
    }
  }

  return (
    <div className="sa-container">
      <div className="sa-title">
        <FaUserShield />
        <h2>Panel Super Admin</h2>
      </div>
      <p className="sa-subtitle">Buat akun berdasarkan <b>SKPD → Pegawai → Peran</b>. Username bebas.</p>

      {/* Wizard */}
      <form className="sa-card sa-form" onSubmit={handleCreate}>
        <div className="sa-grid-2">
          <div className="sa-field">
            <label>SKPD</label>
            <select value={selectedSkpd} onChange={(e) => { setSelectedSkpd(e.target.value); setSelectedPegawai(""); }} required>
              <option value="">-- pilih SKPD --</option>
              {skpd.map((s) => (
                <option key={s.idSKPD} value={s.idSKPD}>
                  {s.nama_skpd || s.kode_skpd}
                </option>
              ))}
            </select>
          </div>
          <div className="sa-field">
            <label>Pegawai</label>
            <select value={selectedPegawai} onChange={(e) => setSelectedPegawai(e.target.value)} disabled={!selectedSkpd} required>
              <option value="">-- pilih Pegawai --</option>
              {pegawaiBySkpd.map((p) => (
                <option key={p.idPegawai} value={p.idPegawai}>
                  {(p.nama_pegawai || p.nama) + (p.NIP ? ` (${p.NIP})` : "")}
                </option>
              ))}
            </select>
          </div>
          <div className="sa-field">
            <label>Peran</label>
            <select value={selectedPeran} onChange={(e) => setSelectedPeran(e.target.value)} required>
              <option value="">-- pilih Peran --</option>
              {peran.map((pr) => (
                <option key={pr.idPeran} value={pr.idPeran}>
                  {pr.nama_peran || pr.namaPeran}
                </option>
              ))}
            </select>
          </div>
          <div className="sa-field">
            <label>Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="akun.username" required />
          </div>
        </div>

        {infoPassword && <div className="sa-alert sa-alert-success">{infoPassword}</div>}
        {error && <div className="sa-alert sa-alert-danger">{error}</div>}

        <div className="sa-actions">
          <button type="button" className="sa-btn sa-btn-secondary" onClick={loadAll} disabled={saving || loading}>
            <FaSync /> Muat Ulang
          </button>
          <button type="submit" className="sa-btn sa-btn-primary" disabled={saving}>
            <FaPlus /> Buat Akun
          </button>
        </div>
      </form>

      {/* List Akun */}
      <div className="sa-card sa-table-wrap">
        <div className="sa-table-toolbar">
          <div className="sa-search">
            <FaSearch />
            <input placeholder="Cari username / peran / pegawai / SKPD…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="sa-filter" value={filterPeran} onChange={(e) => setFilterPeran(e.target.value)}>
            <option value="">Semua peran</option>
            {peran.map((p) => (
              <option key={p.idPeran} value={(p.nama_peran || p.namaPeran || "").toString().toLowerCase()}>
                {p.nama_peran || p.namaPeran}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Memuat data akun…</p>
        ) : (
          <table className="sa-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Peran</th>
                <th>Pegawai</th>
                <th>SKPD</th>
                <th style={{ width: 120 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredAkun.map((r) => (
                <tr key={r.idAkun}>
                  <td>{r.username}</td>
                  <td>{r.peran?.nama_peran || r.peran?.namaPeran || r.idPeran}</td>
                  <td>{r.pegawai?.nama_pegawai || r.pegawai?.nama || r.idPegawai}</td>
                  <td>{r.pegawai?.skpd?.nama_skpd || r.pegawai?.skpd?.kode_skpd || "-"}</td>
                  <td>
                    <button className="sa-btn sa-btn-danger" onClick={() => handleDelete(r)}>
                      <FaTrash /> Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {!filteredAkun.length && (
                <tr>
                  <td colSpan={5} className="sa-empty">Tidak ada data.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
