import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { FaChartBar, FaBullhorn, FaUsers, FaDatabase } from "react-icons/fa";
import { fetchDashboardSummary, fetchDashboardStatistik } from "../services/dashboard";
import "../styles/dashboard.css";

export default function Dashboard() {
  const { token, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [statistik, setStatistik] = useState([]);
  const [loading, setLoading] = useState(true);

  const pieData = [
    { name: "Sosialisasi", value: summary?.sosialisasi || 0 },
    { name: "Pembinaan", value: summary?.pembinaan || 0 },
    { name: "Lainnya", value: Math.max(0, (summary?.total || 0) - ((summary?.sosialisasi || 0) + (summary?.pembinaan || 0))) }
  ];

  const COLORS = ["#3b82f6", "#22c55e", "#facc15"];

  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      try {
        const s = await fetchDashboardSummary(token);
        const st = await fetchDashboardStatistik(token);

        if (!ignore) {
          setSummary(s);
          // backend return {tahun, total} → recharts butuh {year, value}
          setStatistik(st.map(item => ({ year: item.tahun, value: item.total })));
        }
      } catch (err) {
        console.error("Gagal ambil dashboard:", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [token]);

  if (loading) return <p>Memuat dashboard…</p>;

  return (
    <div className="dashboard">
      {/* Greeting */}
      <div className="greeting">
        <h1>
          Halo {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "User"} !
        </h1>
        <p>Selamat datang kembali, berikut ringkasan aktivitas terkini.</p>
      </div>

      {/* Top Cards */}
      <div className="cards">
        <Card title="Total Kegiatan" value={summary.total} icon={<FaChartBar />} className="card-total" />
        <Card title="Kegiatan Sosialisasi" value={summary.sosialisasi} icon={<FaBullhorn />} className="card-sosialisasi" />
        <Card title="Kegiatan Pembinaan" value={summary.pembinaan} icon={<FaUsers />} className="card-pembinaan" />
        <Card title="E-Data" value="Efisiensi & Transparansi" icon={<FaDatabase />} className="card-edata" />
      </div>

      {/* Widgets */}
      <div className="widgets">
        {/* Line Chart */}
        <div className="panel">
          <div className="panel-head">
            <h3>Statistik Pertumbuhan Kegiatan</h3>
            <span className="sub">Per Tahun</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={statistik}>
              <defs>
                <linearGradient id="growthArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="year" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Area type="monotone" dataKey="value" fill="url(#growthArea)" stroke="none" />
              <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={{ r: 5, fill: "#2563eb" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="panel">
          <div className="panel-head">
            <h3>Proporsi Kegiatan</h3>
            <span className="sub">Distribusi jenis kegiatan</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={90}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, icon, className }) {
  return (
    <div className={`card ${className}`}>
      <div className="card-icon">{icon}</div>
      <div className="card-info">
        <span className="card-title">{title}</span>
        <span className="card-value">{value}</span>
      </div>
    </div>
  );
}
