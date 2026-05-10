import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.svg";
import {
  FaThLarge,
  FaFolder,
  FaUsers,
  FaFileAlt,
  FaSignOutAlt,
  FaCheckCircle,
  // ikon tambahan untuk super admin:
  FaUserShield,
  FaSitemap,
  FaAddressCard,
  FaDatabase,
} from "react-icons/fa";
import "../styles/appLayout.css";
import { useEffect, useState } from "react";

// Menu berdasarkan idPeran (dari backend)
const MENU_BY_ROLE = {
  1: [ // Kepala Bidang
    { to: "/", label: "Dashboard", icon: <FaThLarge className="menu-icon" /> },
    { to: "/kepala-bidang", label: "Verifikasi", icon: <FaCheckCircle className="menu-icon" />, showBadge: true },
  ],
  2: [ // Operator
    { to: "/", label: "Dashboard", icon: <FaThLarge className="menu-icon" /> },
    { to: "/kegiatan", label: "Input Kegiatan", icon: <FaFolder className="menu-icon" /> },
  ],
  3: [ // Dokumentasi
    { to: "/", label: "Dashboard", icon: <FaThLarge className="menu-icon" /> },
    { to: "/dokumentasi", label: "Dokumentasi", icon: <FaFileAlt className="menu-icon" /> },
  ],
  4: [ // Super Admin 
    { to: "/", label: "Dashboard", icon: <FaThLarge className="menu-icon" /> },
    { to: "/super-admin", label: "Kelola Akun", icon: <FaUserShield className="menu-icon" /> },
    { to: "/master/skpd", label: "Master SKPD", icon: <FaSitemap className="menu-icon" /> },
    { to: "/master/pegawai", label: "Master Pegawai", icon: <FaAddressCard className="menu-icon" /> },
    { to: "/master/data", label: "Master Data", icon: <FaDatabase className="menu-icon" /> },
  ],
};

const ROLE_NAME = {
  1: "Kepala Bidang",
  2: "Operator",
  3: "Tim Dokumentasi",
  4: "Super Admin",
};

export default function AppLayout() {
  const { user, logout } = useAuth();

  // default: operator (2). Jika backend kirim idPeran=4 → Super Admin otomatis aktif.
  const idPeran = user?.idPeran || 2;
  const menus = MENU_BY_ROLE[idPeran] || MENU_BY_ROLE[2];
  const roleName = ROLE_NAME[idPeran] || "Operator";

  // ambil jumlah waiting dari localStorage
  const [waitingCount, setWaitingCount] = useState(0);
  useEffect(() => {
    const handleStorage = () => {
      const val = localStorage.getItem("kb_waiting_count");
      setWaitingCount(val ? parseInt(val, 10) : 0);
    };
    handleStorage();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <div className="app-shell">
      {/* HEADER */}
      <header className="header">
        <div className="header-left">
          <img src={logo} alt="logo" className="logo" />
          <span className="brand">e-Data</span>
        </div>
        <div className="header-right">
          <span className="role">{roleName}</span>
          <button onClick={logout} className="logout">
            <FaSignOutAlt className="logout-icon" />
            Logout
          </button>
        </div>
      </header>

      {/* BODY */}
      <div className="body-shell">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <nav className="menu">
            {menus.map((m) => (
              <NavLink key={m.to} to={m.to} end={m.to === "/"} className="menu-item">
                {m.icon}
                <span>{m.label}</span>
                {m.showBadge && waitingCount > 0 && (
                  <span className="menu-badge">{waitingCount}</span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">
            <NavLink to="/profil" className="user-box">
              <div className="user-icon">
                <FaUsers />
              </div>
              <span className="username-text">{user?.username || "username"}</span>
            </NavLink>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
