// src/pages/MasterPegawai.jsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Swal from "sweetalert2";
import { FaAddressCard, FaPlus, FaSave, FaTimes, FaTrash } from "react-icons/fa";
import "../styles/mpg.css";

const init = {
  idSKPD: "",
  NIP: "",
  nama_pegawai: "",
  alamat_pegawai: "",
  email: "",
  nomor_telepon: "",
  gelar_depan: "",
  gelar_belakang: "",
  agama: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  jenis_kelamin: "L",
  status_kawin: "",
  tanggal_diangkat: "",
  tanggal_berhenti: "2099-12-31", // default jika belum berhenti
  status_pegawai: 1,
};

const toArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export default function MasterPegawai() {
  const { token } = useAuth();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const [skpd, setSkpd] = useState([]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(init);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [filterSkpd, setFilterSkpd] = useState("");
  const [q, setQ] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([
        api.get("/master/pegawai", { headers }),
        api.get("/master/skpd", { headers }),
      ]);
      setRows(toArray(p));
      setSkpd(toArray(s));
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Gagal memuat Pegawai", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/master/pegawai/${editing.idPegawai}`, form, { headers });
      } else {
        await api.post("/master/pegawai", form, { headers });
      }
      await refresh();
      setEditing(null);
      setForm(init);
      Swal.fire("Berhasil", "Data Pegawai tersimpan", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", err?.response?.data?.message || "Gagal menyimpan Pegawai", "error");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(r) {
    const ok = await Swal.fire({
      title: "Hapus Pegawai?",
      text: r.nama_pegawai || r.nama,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });
    if (!ok.isConfirmed) return;
    try {
      await api.delete(`/master/pegawai/${r.idPegawai}`, { headers });
      await refresh();
      Swal.fire("Berhasil", "Pegawai dihapus", "success");
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Gagal menghapus Pegawai", "error");
    }
  }

  const filtered = useMemo(() => {
    let r = [...rows];
    if (filterSkpd) r = r.filter((x) => String(x.idSKPD) === String(filterSkpd));
    if (q) {
      const qq = q.toLowerCase();
      r = r.filter((x) =>
        (x.nama_pegawai || x.nama || "").toLowerCase().includes(qq)
      );
    }
    return r;
  }, [rows, filterSkpd, q]);

  return (
    <div className="mpg-container">
      <div className="mpg-title"><FaAddressCard /><h2>Master Pegawai</h2></div>

      <form className="mpg-card mpg-form" onSubmit={onSubmit}>
        <div className="mpg-grid-4">
          <div className="mpg-field">
            <label>SKPD</label>
            <select name="idSKPD" value={form.idSKPD} onChange={onChange} required>
              <option value="">-- pilih SKPD --</option>
              {skpd.map((s) => (
                <option key={s.idSKPD} value={s.idSKPD}>
                  {s.nama_skpd || s.kode_skpd}
                </option>
              ))}
            </select>
          </div>

          <div className="mpg-field">
            <label>NIP</label>
            <input name="NIP" value={form.NIP} onChange={onChange} />
          </div>

          <div className="mpg-field">
            <label>Nama</label>
            <input name="nama_pegawai" value={form.nama_pegawai} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Email</label>
            <input name="email" value={form.email} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Telepon</label>
            <input name="nomor_telepon" value={form.nomor_telepon} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Alamat</label>
            <input name="alamat_pegawai" value={form.alamat_pegawai} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Gelar Depan</label>
            <input name="gelar_depan" value={form.gelar_depan} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Gelar Belakang</label>
            <input name="gelar_belakang" value={form.gelar_belakang} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Agama</label>
            <input name="agama" value={form.agama} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Tempat Lahir</label>
            <input name="tempat_lahir" value={form.tempat_lahir} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Tanggal Lahir</label>
            <input type="date" name="tanggal_lahir" value={form.tanggal_lahir} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Jenis Kelamin</label>
            <select name="jenis_kelamin" value={form.jenis_kelamin} onChange={onChange}>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>

          <div className="mpg-field">
            <label>Status Kawin</label>
            <input name="status_kawin" value={form.status_kawin} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Tanggal Diangkat</label>
            <input type="date" name="tanggal_diangkat" value={form.tanggal_diangkat} onChange={onChange} required />
          </div>

          <div className="mpg-field">
            <label>Tanggal Berhenti</label>
            <input type="date" name="tanggal_berhenti" value={form.tanggal_berhenti} onChange={onChange} />
          </div>

          <div className="mpg-field">
            <label>Status Pegawai</label>
            <select name="status_pegawai" value={form.status_pegawai} onChange={onChange}>
              <option value={1}>Aktif</option>
              <option value={0}>Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="mpg-actions">
          {editing ? (
            <>
              <button type="submit" className="mpg-btn mpg-btn-primary" disabled={saving}><FaSave /> Simpan</button>
              <button type="button" className="mpg-btn" onClick={() => { setEditing(null); setForm(init); }}><FaTimes /> Batal</button>
            </>
          ) : (
            <button type="submit" className="mpg-btn mpg-btn-primary" disabled={saving}><FaPlus /> Tambah</button>
          )}
        </div>
      </form>

      <div className="mpg-card">
        <div className="mpg-toolbar">
          <div className="mpg-filter">
            <label>Filter SKPD</label>
            <select value={filterSkpd} onChange={(e) => setFilterSkpd(e.target.value)}>
              <option value="">Semua</option>
              {skpd.map((s) => (
                <option key={s.idSKPD} value={s.idSKPD}>
                  {s.nama_skpd || s.kode_skpd}
                </option>
              ))}
            </select>
          </div>
          <input className="mpg-q" placeholder="Cari nama…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {loading ? (
          <p>Memuat data…</p>
        ) : (
          <table className="mpg-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>NIP</th>
                <th>SKPD</th>
                <th>Email</th>
                <th style={{width:120}}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.idPegawai}>
                  <td>{r.nama_pegawai || r.nama}</td>
                  <td>{r.NIP || "-"}</td>
                  <td>{r.skpd?.nama_skpd || r.skpd?.kode_skpd || r.idSKPD}</td>
                  <td>{r.email}</td>
                  <td>
                    <button className="mpg-btn" onClick={() => {
                      setEditing(r);
                      setForm({
                        idSKPD: r.idSKPD || r.skpd?.idSKPD || "",
                        NIP: r.NIP || "",
                        nama_pegawai: r.nama_pegawai || r.nama || "",
                        alamat_pegawai: r.alamat_pegawai || r.alamat || "",
                        email: r.email || "",
                        nomor_telepon: r.nomor_telepon || "",
                        gelar_depan: r.gelar_depan || "",
                        gelar_belakang: r.gelar_belakang || "",
                        agama: r.agama || "",
                        tempat_lahir: r.tempat_lahir || "",
                        tanggal_lahir: r.tanggal_lahir || "",
                        jenis_kelamin: r.jenis_kelamin || "L",
                        status_kawin: r.status_kawin || "",
                        tanggal_diangkat: r.tanggal_diangkat || "",
                        tanggal_berhenti: r.tanggal_berhenti || "2099-12-31",
                        status_pegawai: r.status_pegawai ?? 1,
                      });
                    }}>Edit</button>
                    <button className="mpg-btn mpg-btn-danger" onClick={() => onDelete(r)}><FaTrash /> Hapus</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={5} className="mpg-empty">Tidak ada data</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
