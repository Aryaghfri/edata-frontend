import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getKegiatan, updateKegiatan } from "../services/kegiatan";
import { fetchSkpd, fetchJenisKegiatan } from "../services/master";
import Swal from "sweetalert2";
import "../styles/tambahKegiatan.css";

export default function EditKegiatan() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [skpdList, setSkpdList] = useState([]);
  const [jenisList, setJenisList] = useState([]);
  const [editable, setEditable] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [skpdRes, jenisRes, kegRes] = await Promise.all([
          fetchSkpd(token),
          fetchJenisKegiatan(token),
          getKegiatan(token, id),
        ]);

        setSkpdList(skpdRes.data || skpdRes);
        setJenisList(jenisRes.data || jenisRes);

        const data = kegRes.data || kegRes;
        if (Array.isArray(data.skpd) && data.skpd.length > 0) {
          data.idSKPD = data.skpd[0].idSKPD;
        }
        setForm(data);

        const v = data.verifikasi ?? data.verification;
        if (v !== 0 && v !== 3) {
          setEditable(false);
        }
      } catch (err) {
        console.error("Gagal load data:", err);
        Swal.fire("Error", "Gagal memuat data kegiatan", "error");
      }
    }
    loadData();
  }, [id, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editable) {
      Swal.fire("Info", "Kegiatan tidak bisa diedit, bukan status revisi.", "warning");
      return;
    }

    const result = await Swal.fire({
      title: "Konfirmasi",
      text: "Apakah Anda yakin ingin memperbarui kegiatan ini?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Update",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        const payload = {
          ...form,
          idSKPD: Array.isArray(form.idSKPD) ? form.idSKPD : [Number(form.idSKPD)],
        };
        await updateKegiatan(token, id, payload);
        Swal.fire("Berhasil", "Kegiatan berhasil diperbarui", "success").then(() =>
          navigate("/kegiatan")
        );
      } catch (err) {
        console.error("Gagal update kegiatan:", err);
        Swal.fire("Error", "Gagal memperbarui kegiatan", "error");
      }
    }
  };

  if (!form) return <p>Memuat data untuk edit...</p>;

  return (
    <div className="tk-form-wrap">
      <h2>Edit Kegiatan</h2>
      <form className="tk-kegiatan-form" onSubmit={handleSubmit}>
        <div className="tk-form-group">
          <label>Nama Kegiatan</label>
          <input
            type="text"
            name="nama_kegiatan"
            value={form.nama_kegiatan || ""}
            onChange={handleChange}
            disabled={!editable}
          />
        </div>

        <div className="tk-form-group">
          <label>Peserta SKPD</label>
          <select
            name="idSKPD"
            value={form.idSKPD || ""}
            onChange={handleChange}
            disabled={!editable}
          >
            <option value="">Pilih SKPD</option>
            {skpdList.map((skpd) => (
              <option key={skpd.idSKPD} value={skpd.idSKPD}>
                {skpd.nama_skpd}
              </option>
            ))}
          </select>
        </div>

        <div className="tk-form-group">
          <label>Jenis Kegiatan</label>
          <select
            name="idJenis_kegiatan"
            value={form.idJenis_kegiatan || ""}
            onChange={handleChange}
            disabled={!editable}
          >
            <option value="">Pilih jenis kegiatan</option>
            {jenisList.map((jenis) => (
              <option key={jenis.idJenis_kegiatan} value={jenis.idJenis_kegiatan}>
                {jenis.nama_jenis_kegiatan}
              </option>
            ))}
          </select>
        </div>

        <div className="tk-form-group">
          <label>Lokasi</label>
          <input
            type="text"
            name="lokasi"
            value={form.lokasi || ""}
            onChange={handleChange}
            disabled={!editable}
          />
        </div>

        <div className="tk-form-group">
          <label>Anggaran</label>
          <input
            type="text"
            name="anggaran"
            value={form.anggaran || ""}
            onChange={handleChange}
            disabled={!editable}
          />
        </div>

        <div className="tk-form-group">
          <label>Tanggal Kegiatan</label>
          <input
            type="date"
            name="waktu"
            value={form.waktu || ""}
            onChange={handleChange}
            disabled={!editable}
          />
        </div>

        <div className="tk-form-actions">
          <button
            type="button"
            className="tk-btn-secondary"
            onClick={() => navigate("/kegiatan")}
          >
            Kembali
          </button>
          {editable && (
            <button type="submit" className="tk-btn-primary">
              Update
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
