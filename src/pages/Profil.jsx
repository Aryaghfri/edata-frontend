import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchUser, changePassword } from "../services/user";
import Swal from "sweetalert2";
import "../styles/profil.css";

export default function Profil() {
  const { token, logout } = useAuth();

  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetchUser(token);
        setUser(res);
      } catch (err) {
        console.error("Gagal ambil user:", err);
        Swal.fire("Error", "Tidak bisa memuat data user", "error");
      }
    }
    loadUser();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.current_password || !form.new_password || !form.new_password_confirmation) {
      Swal.fire("Error", "Semua field wajib diisi!", "error");
      return;
    }

    if (form.new_password !== form.new_password_confirmation) {
      Swal.fire("Error", "Konfirmasi password baru tidak sama!", "error");
      return;
    }

    try {
      await changePassword(token, form);
      Swal.fire({
        icon: "success",
        title: "Password berhasil diubah",
        text: "Silakan login ulang dengan password baru",
      }).then(() => logout());
    } catch (err) {
      console.error("Gagal ubah password:", err);
      Swal.fire("Error", err.response?.data?.message || "Gagal ubah password", "error");
    }
  };

  return (
    <div className="profil-wrap">
      <h2>Profil Pengguna</h2>

      {/* Informasi akun */}
      <div className="profil-info">
        <div className="form-group">
          <label>Username</label>
          <input type="text" value={user?.username || ""} disabled />
        </div>

        <div className="form-group">
          <label>Role</label>
          <input type="text" value={user?.role || ""} disabled />
        </div>

        <div className="form-group">
          <label>ID Pegawai</label>
          <input type="text" value={user?.idPegawai || "-"} disabled />
        </div>
      </div>

      {/* Form ubah password */}
      <form className="profil-form" onSubmit={handleSubmit}>
        <h3>Ubah Password</h3>

        <div className="form-group">
          <label>Password Lama</label>
          <input
            type="password"
            name="current_password"
            value={form.current_password}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Password Baru</label>
          <input
            type="password"
            name="new_password"
            value={form.new_password}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Konfirmasi Password Baru</label>
          <input
            type="password"
            name="new_password_confirmation"
            value={form.new_password_confirmation}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn-primary">
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}
