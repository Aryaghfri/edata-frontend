import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import "../styles/login.css";
import { getCaptchaService } from "../services/auth";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
    captcha: "",
    captcha_key: "" // dari backend
  });

  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [captchaUrl, setCaptchaUrl] = useState(null);
  const userRef = useRef(null);

  // Load captcha pertama kali
  useEffect(() => {
    userRef.current?.focus();
    refreshCaptcha();
  }, []);

  // Kalau sudah login, redirect ke home
  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  // Ambil captcha baru dari backend
  async function refreshCaptcha() {
    try {
      const data = await getCaptchaService();
      setForm(f => ({ ...f, captcha_key: data.captcha_key })); // simpan key
      setCaptchaUrl(data.captcha_img); // base64 string
    } catch (err) {
      console.error("Gagal ambil captcha:", err);
      setError("Gagal memuat captcha. Coba refresh halaman.");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.username || !form.password || !form.captcha || !form.captcha_key) {
      setError("Username, kata sandi, dan captcha wajib diisi.");
      return;
    }

    try {
      setSubmitting(true);
      await login(form); // kirim { username, password, captcha, captcha_key }
      navigate("/", { replace: true });
    } catch (err) {
      const res = err?.response?.data;
      if (res?.errors) {
        const firstError = Object.values(res.errors)[0][0];
        setError(firstError);
      } else {
        setError(res?.message || err.message || "Login gagal.");
      }
      refreshCaptcha(); // ganti captcha setelah gagal
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-container">
        {/* KIRI */}
        <aside className="left">
          <div className="left-inner">
            <div className="brand">
              <img src={logo} alt="Logo e-Data" />
              <span className="brand-text">e-Data</span>
            </div>
            <div className="promo-stack">
              <div className="promo-card c1 outline"><span>Memetakan<br/>Proses Bisnis</span></div>
              <div className="promo-card c2"><span>Menyusun Master Data<br/>Indikator Kinerja (KPI)</span></div>
              <div className="promo-card c3"><span>Merekam dan mengelola<br/>Kegiatan Statistik Sektoral</span></div>
            </div>
            <p className="left-caption">
              Masuk ke <span className="blue">e-Data</span> sesuai dengan role masing - masing
            </p>
          </div>
        </aside>

        {/* KANAN */}
        <main className="right">
          <div className="right-inner">
            <h1 className="title">Selamat Datang di <span className="blue strong">E-Data</span></h1>
            <p className="subtitle">Silahkan isi username dan password </p>

            <form 
  className="form" 
  onSubmit={onSubmit} 
  method="POST"   // ✅ tambahkan ini
  noValidate
>
  {error && <div style={{ color: "#dc2626", fontSize: 14 }}>{error}</div>}

  {/* Username */}
  <label className="field">
    <span>Username</span>
    <input
      ref={userRef}
      type="text"
      placeholder="username"
      value={form.username}
      onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))}
    />
  </label>

  {/* Password */}
  <label className="field">
    <span>Kata Sandi</span>
    <div className="password">
      <input
        type={show ? "text" : "password"}
        placeholder="••••••••"
        value={form.password}
        onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
      />
      <button
        type="button"   // ✅ jangan sampai submit
        className="eye"
        onClick={() => setShow(v => !v)}
        aria-label="toggle password"
      >
        {show ? "🙈" : "👁️"}
      </button>
    </div>
  </label>

  {/* Captcha */}
  <label className="field">
    <span>Captcha</span>
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <input
        type="text"
        placeholder="Masukkan captcha"
        value={form.captcha}
        onChange={(e) => setForm(f => ({ ...f, captcha: e.target.value }))}
      />
      {captchaUrl && (
        <img
          src={captchaUrl}
          alt="captcha"
          onClick={refreshCaptcha}
          style={{
            cursor: "pointer",
            border: "1px solid #ddd",
            borderRadius: "8px",
            height: "46px"
          }}
        />
      )}
    </div>
  </label>

  <button type="submit" className="submit" disabled={submitting}>
    {submitting ? "Memproses..." : "Masuk"}
  </button>
</form>

          </div>
        </main>
      </div>
    </div>
  );
}
