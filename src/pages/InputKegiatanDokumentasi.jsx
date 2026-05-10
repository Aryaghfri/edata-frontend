import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchKegiatanDok, searchKegiatanDok } from "../services/dokumentasi";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaUpload } from "react-icons/fa";
import Swal from "sweetalert2";
import "../styles/inputKegiatanDokumentasi.css";

export default function InputKegiatanDokumentasi() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [kegiatan, setKegiatan] = useState([]);
  const [keyword, setKeyword] = useState("");

  async function loadData(q = "") {
    setLoading(true);
    try {
      let res;
      if (q) {
        res = await searchKegiatanDok(token, q);
      } else {
        res = await fetchKegiatanDok(token);
      }

      // 🚀 Filter agar hanya tampil yang BELUM dikirim
      const filtered = (res.data || []).filter(
        (row) => row.status !== "Sudah dikirim" && row.status !== "Menunggu verifikasi Kabid"
      );

      setKegiatan(filtered);
    } catch (err) {
      console.error("Gagal ambil kegiatan:", err);
      Swal.fire("Error", "Gagal memuat data kegiatan", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [token]);

  if (loading) {
    return <p className="dkd-loading">Memuat data kegiatan...</p>;
  }

  return (
    <div className="dkd-wrap">
      {/* HEADER */}
      <div className="dkd-head">
        <h2 className="dkd-title">
          Daftar Kegiatan <span>(Tim Dokumentasi)</span>
        </h2>
        <div className="dkd-actions">
          <div className="dkd-search-bar">
            <input
              type="text"
              placeholder="Cari kegiatan berdasarkan nama, SKPD, atau petugas..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadData(keyword)}
            />
            <button className="dkd-btn dkd-btn-search small" onClick={() => loadData(keyword)}>
              <FaSearch /> Cari
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="dkd-card">
        <table className="dkd-table">
          <thead>
            <tr>
              <th>Nama Kegiatan</th>
              <th>Peserta SKPD</th>
              <th>Petugas</th>
              <th>Tanggal</th>
              <th style={{ width: "160px" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kegiatan.length > 0 ? (
              kegiatan.map((row) => (
                <tr key={row.idkegiatan}>
                  <td>{row.nama_kegiatan}</td>
                  <td>{row.skpd}</td>
                  <td>{row.petugas}</td>
                  <td>{row.tanggal_input || row.waktu || "-"}</td>
                  <td className="dkd-aksi">
                    <button
                      className="dkd-btn dkd-btn-upload small"
                      onClick={() => navigate(`/dokumentasi/${row.idkegiatan}/unggah`)}
                    >
                      <FaUpload /> Unggah
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="dkd-empty">
                  Tidak ada kegiatan untuk ditampilkan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
