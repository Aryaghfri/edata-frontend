import api from "./api";

const TOKEN_KEY = "token";

// helper kecil
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (t) => t && localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// 🔹 Ambil captcha dari backend
export async function getCaptchaService() {
  const res = await api.get("/captcha");
  return res.data;
}

// 🔹 Login dengan username, password, captcha_key, dan captcha
export async function loginService({ username, password, captcha_key, captcha }) {
  const res = await api.post("/login", {
    username,
    password,
    captcha_key,
    captcha,
  });

  // backend kamu mengembalikan { message, token, user } — tapi dibuat tahan-banting
  const data = res?.data || {};
  const token = data.accessToken || data.token || data?.data?.token;

  // simpan token untuk dipakai interceptor Authorization
  if (token) saveToken(token);

  return data; // { message, token?, user? }
}

// 🔹 Logout
export async function logoutService() {
  try {
    const res = await api.post("/logout");
    return res.data; // { message }
  } finally {
    // apapun hasilnya, bersihkan token lokal
    clearToken();
  }
}

// 🔹 Ambil data user login (profil)
//   Berkat interceptor di api.js, Authorization akan ikut otomatis
export async function getUserService() {
  const res = await api.get("/user");
  // backend bisa {status, data:{...}} atau langsung {...}
  return res.data?.data ?? res.data;
}
