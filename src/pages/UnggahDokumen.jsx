// src/pages/UnggahDokumen.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getKegiatanDok,
  fetchDokumen,
  uploadDokumen,
  deleteDokumen,
  submitDokumen,
} from "../services/dokumentasi";
import { fetchJenisDokumen } from "../services/master";
import Swal from "sweetalert2";
import "../styles/unggahDokumen.css";

export default function UnggahDokumen() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [kegiatan, setKegiatan] = useState(null);
  const [dokumenList, setDokumenList] = useState([]);
  const [jenisList, setJenisList] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  // ⬇️ Tambah nama_dokumen
  const [formDokumen, setFormDokumen] = useState([
    { nomor_dokumen: "", nama_dokumen: "", idJenis_dokumen: "", file: null },
  ]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [kegRes, jenisRes, dokRes] = await Promise.all([
          getKegiatanDok(token, id),
          fetchJenisDokumen(token),
          fetchDokumen(token, id),
        ]);

        setKegiatan(kegRes);
        setJenisList(jenisRes.data || []);
        setDokumenList(dokRes.data || []);

        // kalau sudah submit ke Kabid, disable upload
        if (dokRes.data?.some((d) => d.status === "Menunggu verifikasi Kabid")) {
          setSubmitted(true);
        }
      } catch (err) {
        Swal.fire("Error", "Gagal memuat data kegiatan/dokumen", "error");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [token, id]);

  const addForm = () => {
    setFormDokumen((prev) => [
      ...prev,
      { nomor_dokumen: "", nama_dokumen: "", idJenis_dokumen: "", file: null },
    ]);
  };

  const handleChange = (index, e) => {
    const newForms = [...formDokumen];
    if (e.target.name === "file") {
      newForms[index][e.target.name] = e.target.files[0];
    } else {
      newForms[index][e.target.name] = e.target.value;
    }
    setFormDokumen(newForms);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    try {
      for (const doc of formDokumen) {
        if (!doc.file) continue;

        const formData = new FormData();
        formData.append("nomor_dokumen", doc.nomor_dokumen || "");
        formData.append("nama_dokumen", doc.nama_dokumen || ""); // ⬅️ WAJIB buat backend
        formData.append("idJenis_dokumen", doc.idJenis_dokumen || "");
        formData.append("file", doc.file);

        await uploadDokumen(token, id, formData);
      }

      Swal.fire("Sukses", "Dokumen berhasil disimpan sebagai Draft", "success");
      const res = await fetchDokumen(token, id);
      setDokumenList(res.data || []);
      setFormDokumen([
        { nomor_dokumen: "", nama_dokumen: "", idJenis_dokumen: "", file: null },
      ]);
    } catch (err) {
      Swal.fire("Error", "Upload gagal", "error");
    }
  };

  const handleDelete = async (idDokumen) => {
    const confirm = await Swal.fire({
      title: "Hapus dokumen ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya",
      cancelButtonText: "Batal",
    });

    if (confirm.isConfirmed) {
      try {
        await deleteDokumen(token, idDokumen);
        const res = await fetchDokumen(token, id);
        setDokumenList(res.data || []);
        Swal.fire("Berhasil", "Dokumen dihapus", "success");
      } catch {
        Swal.fire("Error", "Gagal hapus", "error");
      }
    }
  };

  const handleSubmitToKabid = async () => {
    const confirm = await Swal.fire({
      title: "Kirim ke Kabid?",
      text: "Setelah dikirim semua dokumen akan dikunci",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Kirim",
      cancelButtonText: "Batal",
    });

    if (confirm.isConfirmed) {
      try {
        await submitDokumen(token, id);
        setSubmitted(true);
        Swal.fire("Sukses", "Semua dokumen berhasil dikirim", "success");
      } catch {
        Swal.fire("Error", "Gagal kirim", "error");
      }
    }
  };

  if (loading) return <p className="dkd-loading-text">Memuat data...</p>;

  return (
    <div className="dkd-page">
      <h2 className="dkd-title">Unggah Dokumen Kegiatan</h2>

      {/* Data Kegiatan */}
      <div className="dkd-form-grid">
        <div className="dkd-form-row">
          <label>Nama Kegiatan</label>
          <input value={kegiatan?.nama_kegiatan || ""} disabled />
        </div>
        <div className="dkd-form-row">
          <label>Peserta SKPD</label>
          <input value={kegiatan?.skpd || ""} disabled />
        </div>
        <div className="dkd-form-row">
          <label>Waktu</label>
          <input value={kegiatan?.tanggal_input || ""} disabled />
        </div>
        <div className="dkd-form-row">
          <label>Petugas</label>
          <input value={kegiatan?.petugas || ""} disabled />
        </div>
      </div>

      {/* Daftar Dokumen */}
      <h3 className="dkd-subtitle">Daftar Dokumen</h3>
      {dokumenList.length === 0 ? (
        <p>Belum ada dokumen</p>
      ) : (
        <ul className="dkd-doc-list">
          {dokumenList.map((doc) => (
            <li key={doc.idDokumen}>
              <span>
                📄 {doc.nama_dokumen} ({doc.nomor_dokumen}) —{" "}
                <span
                  className={
                    doc.status === "Draft"
                      ? "dkd-status-draft"
                      : doc.status === "Menunggu verifikasi Kabid"
                      ? "dkd-status-submitted"
                      : "dkd-status-verified"
                  }
                >
                  {doc.status}
                </span>
              </span>
              {!submitted && doc.editable && (
                <button
                  onClick={() => handleDelete(doc.idDokumen)}
                  className="dkd-btn dkd-btn--danger"
                >
                  Hapus
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Form Upload */}
      {!submitted && (
        <>
          <h3 className="dkd-subtitle">Tambah Dokumen Baru</h3>
          <form onSubmit={handleUpload}>
            {formDokumen.map((doc, i) => (
              <div key={i} className="dkd-form-grid">
                <div className="dkd-form-row">
                  <label>Nomor Dokumen</label>
                  <input
                    type="text"
                    name="nomor_dokumen"
                    value={doc.nomor_dokumen}
                    onChange={(e) => handleChange(i, e)}
                    required
                  />
                </div>

                {/* ⬇️ Field Nama Dokumen (wajib) */}
                <div className="dkd-form-row">
                  <label>Nama Dokumen</label>
                  <input
                    type="text"
                    name="nama_dokumen"
                    value={doc.nama_dokumen}
                    onChange={(e) => handleChange(i, e)}
                    required
                  />
                </div>

                <div className="dkd-form-row">
                  <label>Jenis Dokumen</label>
                  <select
                    name="idJenis_dokumen"
                    value={doc.idJenis_dokumen}
                    onChange={(e) => handleChange(i, e)}
                    required
                  >
                    <option value="">Pilih</option>
                    {jenisList.map((jenis) => (
                      <option
                        key={jenis.idJenis_dokumen}
                        value={jenis.idJenis_dokumen}
                      >
                        {jenis.nama_jenis_dokumen}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="dkd-form-row">
                  <label>File</label>
                  <input
                    type="file"
                    name="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx"
                    onChange={(e) => handleChange(i, e)}
                    required
                  />
                </div>
              </div>
            ))}

            {/* ACTION BAR (sticky) */}
            <div className="dkd-actionbar dkd-sticky">
              <div className="dkd-actionbar__left">
                <button
                  type="button"
                  className="dkd-btn dkd-btn--ghost"
                  onClick={() => navigate("/dokumentasi")} // ⬅️ perbaikan path kembali
                >
                  ↩
                </button>
              </div>

              <div className="dkd-actionbar__center">
                <button
                  type="button"
                  className="dkd-btn dkd-btn--icon"
                  onClick={addForm}
                  aria-label="Tambah baris dokumen"
                >
                  ＋
                </button>
              </div>

              <div className="dkd-actionbar__right">
                <button type="submit" className="dkd-btn dkd-btn--primary">
                  Simpan Draft
                </button>

                {dokumenList.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSubmitToKabid}
                    className="dkd-btn dkd-btn--success"
                  >
                    Kirim ke Kabid
                  </button>
                )}
              </div>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
