// src/pages/TambahKegiatan.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createKegiatan } from "../services/kegiatan";
import { fetchSkpd, fetchJenisKegiatan } from "../services/master";
import { fetchUser } from "../services/user";
import Swal from "sweetalert2";
import "../styles/tambahKegiatan.css";

export default function TambahKegiatan() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama_kegiatan: "",
    idSKPD: "",
    idJenis_kegiatan: "",
    idPegawai: "",
    lokasi: "",
    anggaran: "",
    waktu: "",
    verifikasi: 0,
    publikasi: 0,
  });

  const [skpdList, setSkpdList] = useState([]);
  const [jenisList, setJenisList] = useState([]);
  const [petugas, setPetugas] = useState(null); // data user login

  useEffect(() => {
    async function loadMaster() {
      try {
        const skpdRes = await fetchSkpd(token);
        const jenisRes = await fetchJenisKegiatan(token);
        const userRes = await fetchUser(token);

        setSkpdList(skpdRes.data || skpdRes);
        setJenisList(jenisRes.data || jenisRes);

        // simpan data user login
        setPetugas(userRes);
        setForm((prev) => ({
          ...prev,
          idPegawai: userRes.idPegawai, // dikirim ke backend
        }));
      } catch (err) {
        console.error("Gagal load master data:", err);
        Swal.fire("Error", "Gagal memuat master data. Silakan refresh.", "error");
      }
    }

    loadMaster();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAnggaranChange = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    setForm({ ...form, anggaran: raw });
  };

  const formatRupiah = (value) => {
    if (!value) return "";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.nama_kegiatan ||
      !form.idSKPD ||
      !form.idJenis_kegiatan ||
      !form.idPegawai ||
      !form.lokasi ||
      !form.anggaran ||
      !form.waktu
    ) {
      Swal.fire({
        icon: "error",
        title: "Input tidak lengkap",
        text: "Semua field wajib diisi!",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Konfirmasi",
      text: "Apakah Anda yakin ingin menambahkan kegiatan ini?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Tambahkan",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        const payload = {
          nama_kegiatan: form.nama_kegiatan,
          lokasi: form.lokasi,
          anggaran: Number(form.anggaran),
          idJenis_kegiatan: Number(form.idJenis_kegiatan),
          idSKPD: [Number(form.idSKPD)],
          waktu: form.waktu,
          idPegawai: form.idPegawai, // tetap dikirim id
          verifikasi: 0,
          publikasi: 0,
        };

        console.log("Payload dikirim:", payload);

        await createKegiatan(token, payload);

        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Kegiatan berhasil ditambahkan",
          confirmButtonText: "OK",
        }).then(() => navigate("/kegiatan"));
      } catch (err) {
        console.error("Gagal tambah kegiatan:", err);
        Swal.fire("Gagal!", "Terjadi kesalahan saat menambahkan kegiatan.", "error");
      }
    }
  };

  return (
    <div className="tk-form-wrap">
      <h2>Tambah Kegiatan</h2>
      <form className="tk-kegiatan-form" onSubmit={handleSubmit}>
        <div className="tk-form-group">
          <label>Nama Kegiatan</label>
          <input
            type="text"
            name="nama_kegiatan"
            value={form.nama_kegiatan}
            onChange={handleChange}
            required
          />
        </div>

        <div className="tk-form-group">
          <label>Peserta SKPD</label>
          <select name="idSKPD" value={form.idSKPD} onChange={handleChange} required>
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
            value={form.idJenis_kegiatan}
            onChange={handleChange}
            required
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
          <label>Petugas (otomatis)</label>
          <input
            type="text"
            value={petugas?.nama_pegawai || petugas?.username || ""}
            disabled
          />
        </div>

        <div className="tk-form-group">
          <label>Lokasi</label>
          <input
            type="text"
            name="lokasi"
            value={form.lokasi}
            onChange={handleChange}
            required
          />
        </div>

        <div className="tk-form-group">
          <label>Anggaran</label>
          <input
            type="text"
            name="anggaran"
            value={formatRupiah(form.anggaran)}
            onChange={handleAnggaranChange}
            required
          />
        </div>

        <div className="tk-form-group">
          <label>Tanggal Kegiatan</label>
          <input
            type="date"
            name="waktu"
            value={form.waktu}
            onChange={handleChange}
            required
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
          <button type="submit" className="tk-btn-primary">
            Kirim
          </button>
        </div>
      </form>
    </div>
  );
}
