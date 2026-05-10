import { useEffect, useMemo, useState } from "react";
import {
  kbDaftarKegiatan,
  kbDaftarDokumenKegiatan,
  kbVerifikasiDokumen,
  kbVerifikasiKegiatan,
  kbUpdatePublikasi,
  kbSearchKegiatan,
} from "../services/kepalaBidang";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import "../styles/KepalaBidang.css";

export default function KepalaBidang() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [kegiatan, setKegiatan] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dokumen, setDokumen] = useState([]);
  const [search, setSearch] = useState("");
  const [serverList, setServerList] = useState([]);
  const [catatan, setCatatan] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await kbDaftarKegiatan(token);
        setKegiatan(Array.isArray(data) ? data : data?.data || data);
      } catch {
        Swal.fire("Error", "Gagal memuat daftar kegiatan", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  useEffect(() => {
    if (!selected) return;
    const id = selected.idkegiatan || selected.idKegiatan || selected.id;
    kbDaftarDokumenKegiatan(token, id)
      .then((d) => setDokumen(Array.isArray(d) ? d : []))
      .catch(() => Swal.fire("Error", "Gagal memuat dokumen", "error"));
  }, [selected, token]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const q = search.trim();
      if (!q) return setServerList([]);
      try {
        const data = await kbSearchKegiatan(token, q);
        setServerList(data || []);
      } catch {
        setServerList([]);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [search, token]);

  const list = useMemo(() => {
    const source = serverList.length ? serverList : kegiatan;
    const waitingOnly = source.filter((k) => {
      const status = k.verifikasi ?? k.status_kegiatan;
      return status !== 2 && status !== 3;
    });
    if (!search.trim()) return waitingOnly;
    return waitingOnly.filter((k) =>
      (k.nama_kegiatan || "").toLowerCase().includes(search.toLowerCase())
    );
  }, [kegiatan, search, serverList]);

  const statusChip = (v) => {
    if (v === 2 || v === "Diterima")
      return <span className="kpdb-chip kpdb-chip--approve">Diterima</span>;
    if (v === 3 || v === "Ditolak")
      return <span className="kpdb-chip kpdb-chip--reject">Ditolak</span>;
    return <span className="kpdb-chip">Menunggu</span>;
  };
  const publikasiLabel = (p) => (String(p) === "1" ? "Publik" : "Internal");

  const setVerifDokumen = async (idDoc, status) => {
    try {
      await kbVerifikasiDokumen(token, idDoc, status);
      const id = selected.idkegiatan || selected.idKegiatan || selected.id;
      const d = await kbDaftarDokumenKegiatan(token, id);
      setDokumen(d || []);
      Swal.fire("Berhasil", `Dokumen ${status === 2 ? "diterima" : "ditolak"}`, "success");
    } catch {
      Swal.fire("Error", "Gagal mengubah status dokumen", "error");
    }
  };

  const setVerifKegiatan = async (status) => {
    try {
      const id = selected.idkegiatan || selected.idKegiatan || selected.id;
      await kbVerifikasiKegiatan(token, id, status, catatan || null);
      Swal.fire("Berhasil", "Status kegiatan diperbarui", "success");
      setSelected(null);
      const data = await kbDaftarKegiatan(token);
      setKegiatan(Array.isArray(data) ? data : data?.data || data);
    } catch {
      Swal.fire("Error", "Gagal memperbarui status kegiatan", "error");
    }
  };

  const togglePublikasi = async () => {
    try {
      const id = selected.idkegiatan || selected.idKegiatan || selected.id;
      const next = String(selected.publikasi) === "1" ? 0 : 1;
      await kbUpdatePublikasi(token, id, next);
      setSelected((s) => ({ ...s, publikasi: next }));
      Swal.fire("Berhasil", "Status publikasi diubah", "success");
    } catch {
      Swal.fire("Error", "Gagal mengubah publikasi", "error");
    }
  };

  if (loading) return <p className="kpdb-loading">Memuat data…</p>;

  return (
    <div className="kpdb-page">
      <div className="kpdb-header">
        <h2 className="kpdb-title">
          Verifikasi Kegiatan <span className="kpdb-badge">{list.length}</span>
        </h2>
        <input
          className="kpdb-input"
          placeholder="Cari nama kegiatan / SKPD / petugas…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="kpdb-layout">
        {/* Sidebar list */}
        <aside className="kpdb-sidebar">
          {list.length === 0 && <div className="kpdb-empty">Tidak ada kegiatan menunggu</div>}
          {list.map((k) => {
            const id = k.idkegiatan || k.idKegiatan || k.id;
            const active =
              selected &&
              (selected.idkegiatan || selected.idKegiatan || selected.id) === id;
            return (
              <button
                key={id}
                className={`kpdb-card ${active ? "is-active" : ""}`}
                onClick={() => setSelected(k)}
              >
                <div className="kpdb-card__title">{k.nama_kegiatan}</div>
                <div className="kpdb-card__meta">
                  <span>SKPD: {k.skpd?.nama_skpd || k.skpd || "-"}</span>
                  <span>Petugas: {k.pegawai?.nama_pegawai || k.petugas || "-"}</span>
                </div>
                <div className="kpdb-card__footer">
                  {statusChip(k.verifikasi ?? k.status_kegiatan)}
                  <span
                    className={`kpdb-chip ${
                      String(k.publikasi) === "1" ? "kpdb-chip--pub" : "kpdb-chip--int"
                    }`}
                  >
                    {publikasiLabel(k.publikasi)}
                  </span>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Detail */}
        <main className="kpdb-detail">
          {!selected ? (
            <div className="kpdb-empty">Pilih kegiatan untuk memverifikasi.</div>
          ) : (
            <>
              <div className="kpdb-detail-head">
                <div>
                  <h3 className="kpdb-detail-title">{selected.nama_kegiatan}</h3>
                  <div className="kpdb-detail-meta">
                    <span>SKPD: {selected.skpd?.nama_skpd || selected.skpd || "-"}</span>
                    <span>Petugas: {selected.pegawai?.nama_pegawai || selected.petugas || "-"}</span>
                  </div>
                </div>
                <button className="kpdb-btn kpdb-btn--soft" onClick={togglePublikasi}>
                  {String(selected.publikasi) === "1" ? "Jadikan Internal" : "Jadikan Publik"}
                </button>
              </div>

              <h4 className="kpdb-title" style={{ fontSize: 16, marginTop: 14 }}>
                Dokumen Kegiatan
              </h4>
              <div className="kpdb-doc-table">
                <div className="kpdb-doc-row kpdb-doc-row--head">
                  <div>Nomor Dokumen</div>
                  <div>Nama Dokumen</div>
                  <div>Status</div>
                  <div className="kpdb-right">Aksi</div>
                </div>

                {dokumen.length === 0 ? (
                  <div className="kpdb-empty">Belum ada dokumen</div>
                ) : (
                  dokumen.map((d) => {
                    const id = d.idDokumen || d.iddokumen || d.id;

                    // URL file (pakai link_dokumen dari backend; fallback ke /storage/upload_file)
                    const fileUrl =
                      d.link_dokumen ||
                      (d.upload_file ? `/storage/${String(d.upload_file).replace(/^\/+/, "")}` : null);

                    // Status: dukung angka (0/1/2/3) & string
                    const v = d.verifikasi ?? d.status;

                    return (
                      <div className="kpdb-doc-row" key={id}>
                        <div>{d.nomor_dokumen || "—"}</div>
                        <div className="kpdb-doc-name">
                          <span>{d.nama_dokumen || "—"}</span>
                          {fileUrl && (
                            <>
                              {" "}
                              <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="kpdb-link"
                              >
                                Lihat
                              </a>
                            </>
                          )}
                        </div>
                        <div>
                          {v === 2 || v === "Disetujui Kabid" ? (
                            <span className="kpdb-chip kpdb-chip--approve">Diterima</span>
                          ) : v === 3 || v === "Ditolak Kabid" ? (
                            <span className="kpdb-chip kpdb-chip--reject">Ditolak</span>
                          ) : (
                            <span className="kpdb-chip">Menunggu</span>
                          )}
                        </div>
                        <div className="kpdb-right kpdb-doc-actions">
                          <button
                            className="kpdb-btn kpdb-btn--primary"
                            onClick={() => setVerifDokumen(id, 2)}
                          >
                            Terima
                          </button>
                          <button
                            className="kpdb-btn kpdb-btn--danger"
                            onClick={() => setVerifDokumen(id, 3)}
                          >
                            Tolak
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Catatan & Aksi Kegiatan */}
              <div className="kpdb-actionbar kpdb-sticky">
                <input
                  className="kpdb-input kpdb-input--wide"
                  placeholder="Catatan verifikasi (opsional)…"
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                />
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="kpdb-btn kpdb-btn--danger" onClick={() => setVerifKegiatan(3)}>
                    Tolak Kegiatan
                  </button>
                  <button className="kpdb-btn kpdb-btn--success" onClick={() => setVerifKegiatan(2)}>
                    Terima Kegiatan
                  </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
