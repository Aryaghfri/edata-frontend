import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getKegiatan } from "../services/kegiatan";
import { fetchSkpd, fetchJenisKegiatan } from "../services/master";
import Swal from "sweetalert2";
import "../styles/tambahKegiatan.css";

export default function DetailKegiatan() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [skpdList, setSkpdList] = useState([]);
  const [jenisList, setJenisList] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        // data kegiatan
        const res = await getKegiatan(token, id);
        const kegiatan = res.data || res;

        // data master
        const skpdRes = await fetchSkpd(token);
        const jenisRes = await fetchJenisKegiatan(token);

        setSkpdList(skpdRes.data || skpdRes);
        setJenisList(jenisRes.data || jenisRes);

        // simpan form
        setForm(kegiatan);
      } catch (err) {
        console.error("Gagal ambil detail kegiatan:", err);
        Swal.fire("Error", "Gagal memuat detail kegiatan", "error");
      }
    }
    loadData();
  }, [id, token]);

  if (!form) return <p>Memuat detail kegiatan...</p>;

  const skpdName =
    Array.isArray(form.skpd) && form.skpd.length > 0
      ? form.skpd.map((s) => s.nama_skpd).join(", ")
      : "-";
  const jenisName =
    jenisList.find((j) => j.idJenis_kegiatan === form.idJenis_kegiatan)
      ?.nama_jenis_kegiatan || "";

  return (
    <div className="tk-form-wrap">
      <h2>Detail Kegiatan</h2>
      <form className="tk-kegiatan-form">
        <div className="tk-form-group">
          <label>Nama Kegiatan</label>
          <input type="text" value={form.nama_kegiatan} disabled />
        </div>

        <div className="tk-form-group">
          <label>Peserta SKPD</label>
          <input type="text" value={skpdName} disabled />
        </div>

        <div className="tk-form-group">
          <label>Jenis Kegiatan</label>
          <input type="text" value={jenisName} disabled />
        </div>

        <div className="tk-form-group">
          <label>Petugas</label>
          <input type="text" value={form.pegawai?.nama_pegawai || form.idPegawai || ""} disabled />
        </div>

        <div className="tk-form-group">
          <label>Lokasi</label>
          <input type="text" value={form.lokasi} disabled />
        </div>

        <div className="tk-form-group">
          <label>Anggaran</label>
          <input
            type="text"
            value={Number(form.anggaran).toLocaleString("id-ID")}
            disabled
          />
        </div>

        <div className="tk-form-group">
          <label>Tanggal Kegiatan</label>
          <input type="text" value={form.waktu} disabled />
        </div>

        <div className="tk-form-actions">
          <button
            type="button"
            className="tk-btn-secondary"
            onClick={() => navigate("/kegiatan")}
          >
            Kembali
          </button>
        </div>
      </form>
    </div>
  );
}
