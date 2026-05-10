import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  fetchKegiatan,
  searchKegiatan,
  deleteKegiatan,
  getKegiatan,
} from "../services/kegiatan";
import { fetchSkpd, fetchJenisKegiatan } from "../services/master";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "react-icons/fa";
import "../styles/inputKegiatan.css";

export default function InputKegiatan() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [kegiatan, setKegiatan] = useState([]);
  const [selected, setSelected] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [serverList, setServerList] = useState([]);

  // master data
  const [skpdList, setSkpdList] = useState([]);
  const [jenisList, setJenisList] = useState([]);

  useEffect(() => {
    async function loadMaster() {
      try {
        const skpdRes = await fetchSkpd(token);
        const jenisRes = await fetchJenisKegiatan(token);
        setSkpdList(skpdRes.data || skpdRes);
        setJenisList(jenisRes.data || jenisRes);
      } catch (err) {
        console.error("Gagal load master:", err);
      }
    }
    loadMaster();
  }, [token]);

  async function loadData(q = "") {
    setLoading(true);
    try {
      let res;
      if (q) {
        res = await searchKegiatan(token, q);
      } else {
        res = await fetchKegiatan(token);
      }
      const data = res.data || [];
      setKegiatan(data);
      if (data.length > 0) {
        handleSelect(data[0]);
      }
    } catch {
      Swal.fire("Error", "Gagal memuat data kegiatan", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [token]);

  const list = useMemo(() => {
    const source = serverList.length ? serverList : kegiatan;
    if (!keyword.trim()) return source;
    return source.filter((k) =>
      (k.nama_kegiatan || "").toLowerCase().includes(keyword.toLowerCase())
    );
  }, [kegiatan, keyword, serverList]);

  const handleSelect = async (k) => {
    setSelected(k);
    try {
      const res = await getKegiatan(token, k.idkegiatan);
      setSelectedDetail(res.data || res);
    } catch {
      Swal.fire("Error", "Gagal memuat detail kegiatan", "error");
    }
  };

  async function handleDelete(id) {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: "Yakin ingin menghapus kegiatan ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        await deleteKegiatan(token, id);
        Swal.fire("Berhasil!", "Kegiatan berhasil dihapus.", "success");
        loadData(keyword);
        setSelected(null);
        setSelectedDetail(null);
      } catch {
        Swal.fire("Error", "Tidak bisa menghapus kegiatan", "error");
      }
    }
  }

  if (loading) return <p className="op-empty">Memuat data kegiatan...</p>;

  const skpdName =
    Array.isArray(selectedDetail?.skpd) && selectedDetail.skpd.length > 0
      ? selectedDetail.skpd.map((s) => s.nama_skpd).join(", ")
      : "-";

  const jenisName =
    jenisList.find(
      (j) => j.idJenis_kegiatan === selectedDetail?.idJenis_kegiatan
    )?.nama_jenis_kegiatan || "-";

  return (
    <div className="op-page">
      <div className="op-header">
        <h2 className="op-title">
          Daftar Kegiatan <span className="op-badge">{list.length}</span>
        </h2>
        <div className="op-searchbar">
          <input
            type="text"
            className="op-input"
            placeholder="Cari kegiatan..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadData(keyword)}
          />
          <button
            className="op-btn op-btn--primary"
            onClick={() => loadData(keyword)}
          >
            <FaSearch /> Cari
          </button>
          <button
            className="op-btn op-btn--success"
            onClick={() => navigate("/kegiatan/tambah")}
          >
            <FaPlus /> Tambah
          </button>
        </div>
      </div>

      <div className="op-layout">
        <aside className="op-sidebar">
          {list.length === 0 && <div className="op-empty">Belum ada kegiatan</div>}
          {list
            .filter(
              (k) =>
                !k.status?.toLowerCase().includes("sudah diverifikasi")
            )
            .map((k) => {
              const active = selected && selected.idkegiatan === k.idkegiatan;
              return (
                <button
                  key={k.idkegiatan}
                  className={`op-card ${active ? "is-active" : ""}`}
                  onClick={() => handleSelect(k)}
                >
                  <div className="op-card__title">{k.nama_kegiatan}</div>
                  <div className="op-card__meta">
                    <span>SKPD: {Array.isArray(k.skpd) ? k.skpd.join(", ") : k.skpd}</span>
                    <span>Petugas: {k.petugas}</span>
                  </div>
                  <div className="op-card__footer">
                    <StatusChip status={k.status} />
                  </div>
                </button>
              );
            })}
        </aside>

        <main className="op-detail">
          {!selectedDetail ? (
            <div className="op-empty">Pilih kegiatan untuk melihat detail</div>
          ) : (
            <div className="op-detail-card">
              <div className="op-detail-head">
                <h3 className="op-detail-title">
                  {selectedDetail.nama_kegiatan}
                </h3>
                <StatusChip status={selectedDetail.status} />
              </div>

              <div className="op-detail-grid">
                <div>
                  <label>SKPD</label>
                  <p>{skpdName}</p>
                </div>
                <div>
                  <label>Jenis Kegiatan</label>
                  <p>{jenisName}</p>
                </div>
                <div>
                  <label>Petugas</label>
                  <p>{user?.username}</p>
                </div>
                <div>
                  <label>Lokasi</label>
                  <p>{selectedDetail.lokasi}</p>
                </div>
                <div>
                  <label>Anggaran</label>
                  <p>
                    Rp{" "}
                    {Number(selectedDetail.anggaran).toLocaleString("id-ID")}
                  </p>
                </div>
                <div>
                  <label>Tanggal</label>
                  <p>
                    {new Date(selectedDetail.waktu).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {selectedDetail.catatan && (
                <div className="op-catatan-box">
                  <strong>Catatan Verifikasi:</strong>
                  <p>{selectedDetail.catatan}</p>
                </div>
              )}

              <div className="op-actionbar">
  {(() => {
    const statusText =
      selectedDetail?.status || selected?.status || "";
    const normalized = statusText.toLowerCase();

    if (
      normalized.includes("belum") ||
      normalized.includes("tolak") ||
      normalized.includes("ditolak kabid")
    ) {
      return (
        <>
          <button
            className="op-btn op-btn--primary"
            title="Edit kegiatan ini"
            onClick={() =>
              navigate(`/kegiatan/${selectedDetail.idkegiatan}/edit`)
            }
          >
            <FaEdit /> Lihat
          </button>
          <button
            className="op-btn op-btn--danger"
            title="Hapus kegiatan ini"
            onClick={() => handleDelete(selectedDetail.idkegiatan)}
          >
            <FaTrash /> Hapus
          </button>
        </>
      );
    }
    return null;
  })()}
</div>

            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function StatusChip({ status }) {
  const normalized = status?.toLowerCase() || "";
  let cls = "op-chip op-chip--default";
  if (normalized.includes("unggah") || normalized.includes("selesai"))
    cls = "op-chip op-chip--success";
  else if (normalized.includes("menunggu"))
    cls = "op-chip op-chip--warn";
  else if (normalized.includes("tolak"))
    cls = "op-chip op-chip--danger";

  return <span className={cls}>{status || "-"}</span>;
}
