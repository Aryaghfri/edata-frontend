// src/pages/MasterSkpd.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Swal from "sweetalert2";
import { FaSitemap, FaPlus, FaSave, FaTimes, FaTrash, FaSearch } from "react-icons/fa";
import "../styles/mskpd.css";

const init = {
  kode_skpd: "",
  nama_skpd: "",
  alamat_skpd: "",
  nomor_telepon: "",
  email: "",
  website: "",
  tanggal_dibentuk: "",
  status_skpd: 1,
};

const toArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export default function MasterSkpd() {
  const { token } = useAuth();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(init);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");

  const refresh = async () => {
    setLoading(true);
    try {
      const r = await api.get("/master/skpd", { headers });
      setRows(toArray(r));
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Gagal memuat SKPD", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, []);

  const filtered = rows.filter((r) => {
    const s = (r.nama_skpd || r.kode_skpd || "").toLowerCase();
    return s.includes(q.toLowerCase());
  });

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/master/skpd/${editing.idSKPD}`, form, { headers });
      } else {
        await api.post("/master/skpd", form, { headers });
      }
      await refresh();
      setEditing(null);
      setForm(init);
      Swal.fire("Berhasil", "Data SKPD tersimpan", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", err?.response?.data?.message || "Gagal menyimpan SKPD", "error");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(r) {
    const ok = await Swal.fire({
      title: "Hapus SKPD?",
      text: r.nama_skpd || r.kode_skpd,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });
    if (!ok.isConfirmed) return;
    try {
      await api.delete(`/master/skpd/${r.idSKPD}`, { headers });
      await refresh();
      Swal.fire("Berhasil", "SKPD dihapus", "success");
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Gagal menghapus SKPD", "error");
    }
  }

  return (
    <div className="mskpd-container">
      <div className="mskpd-title"><FaSitemap /><h2>Master SKPD</h2></div>

      <form className="mskpd-card mskpd-form" onSubmit={onSubmit}>
        <div className="mskpd-grid-3">
          <div className="mskpd-field">
            <label>Kode SKPD</label>
            <input name="kode_skpd" value={form.kode_skpd} onChange={onChange} required />
          </div>
          <div className="mskpd-field">
            <label>Nama SKPD</label>
            <input name="nama_skpd" value={form.nama_skpd} onChange={onChange} />
          </div>
          <div className="mskpd-field">
            <label>Tanggal Dibentuk</label>
            <input type="date" name="tanggal_dibentuk" value={form.tanggal_dibentuk || ""} onChange={onChange} />
          </div>

          <div className="mskpd-field">
            <label>Alamat</label>
            <input name="alamat_skpd" value={form.alamat_skpd} onChange={onChange} />
          </div>
          <div className="mskpd-field">
            <label>Telepon</label>
            <input name="nomor_telepon" value={form.nomor_telepon} onChange={onChange} />
          </div>
          <div className="mskpd-field">
            <label>Email</label>
            <input name="email" value={form.email} onChange={onChange} />
          </div>

          <div className="mskpd-field">
            <label>Website</label>
            <input name="website" value={form.website} onChange={onChange} />
          </div>
          <div className="mskpd-field">
            <label>Status</label>
            <select name="status_skpd" value={form.status_skpd} onChange={onChange}>
              <option value={1}>Aktif</option>
              <option value={0}>Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="mskpd-actions">
          {editing ? (
            <>
              <button type="submit" className="mskpd-btn mskpd-btn-primary" disabled={saving}><FaSave /> Simpan</button>
              <button type="button" className="mskpd-btn" onClick={() => { setEditing(null); setForm(init); }}><FaTimes /> Batal</button>
            </>
          ) : (
            <button type="submit" className="mskpd-btn mskpd-btn-primary" disabled={saving}><FaPlus /> Tambah</button>
          )}
        </div>
      </form>

      <div className="mskpd-card">
        <div className="mskpd-toolbar">
          <div className="mskpd-search">
            <FaSearch /><input placeholder="Cari SKPD…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <p>Memuat data…</p>
        ) : (
          <table className="mskpd-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama</th>
                <th>Telepon</th>
                <th>Email</th>
                <th style={{width:120}}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.idSKPD}>
                  <td>{r.kode_skpd}</td>
                  <td>{r.nama_skpd}</td>
                  <td>{r.nomor_telepon}</td>
                  <td>{r.email}</td>
                  <td>
                    <button className="mskpd-btn" onClick={() => { setEditing(r); setForm({
                      kode_skpd: r.kode_skpd || "",
                      nama_skpd: r.nama_skpd || "",
                      alamat_skpd: r.alamat_skpd || "",
                      nomor_telepon: r.nomor_telepon || "",
                      email: r.email || "",
                      website: r.website || "",
                      tanggal_dibentuk: r.tanggal_dibentuk || "",
                      status_skpd: r.status_skpd ?? 1,
                    }); }}>Edit</button>
                    <button className="mskpd-btn mskpd-btn-danger" onClick={() => onDelete(r)}><FaTrash /> Hapus</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={5} className="mskpd-empty">Tidak ada data</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
