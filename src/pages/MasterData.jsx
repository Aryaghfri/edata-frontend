//src/pages/MasterData.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { FaDatabase } from "react-icons/fa";
import "../styles/md.css";

const toArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export default function MasterData() {
  const { token } = useAuth();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const [jenisDok, setJenisDok] = useState([]);
  const [jenisKeg, setJenisKeg] = useState([]);
  const [peran, setPeran] = useState([]);

  useEffect(() => {
    (async () => {
      const [jd, jk, pr] = await Promise.all([
        api.get("/master/jenis-dokumen", { headers }),
        api.get("/master/jenis-kegiatan", { headers }),
        api.get("/master/peran", { headers }),
      ]);
      setJenisDok(toArray(jd));
      setJenisKeg(toArray(jk));
      setPeran(toArray(pr));
    })();
  }, []); // eslint-disable-line

  return (
    <div className="md-container">
      <div className="md-title"><FaDatabase /><h2>Master Data</h2></div>
      <p className="md-subtitle">Data referensi (read‑only): jenis dokumen, jenis kegiatan, dan peran.</p>

      <div className="md-grid">
        <section className="md-card">
          <h3>Jenis Dokumen</h3>
          <ul>
            {jenisDok.map((x) => (
              <li key={x.idJenis_dokumen}>{x.nama_jenis_dokumen}</li>
            ))}
            {!jenisDok.length && <li className="md-empty">Tidak ada data</li>}
          </ul>
        </section>

        <section className="md-card">
          <h3>Jenis Kegiatan</h3>
          <ul>
            {jenisKeg.map((x) => (
              <li key={x.idJenis_kegiatan}>{x.nama_jenis_kegiatan}</li>
            ))}
            {!jenisKeg.length && <li className="md-empty">Tidak ada data</li>}
          </ul>
        </section>

        <section className="md-card">
          <h3>Peran</h3>
          <ul>
            {peran.map((x) => (
              <li key={x.idPeran}>{x.nama_peran || x.namaPeran}</li>
            ))}
            {!peran.length && <li className="md-empty">Tidak ada data</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
