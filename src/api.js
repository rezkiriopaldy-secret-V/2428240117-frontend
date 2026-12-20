import axios from 'axios';

// Pembungkus Axios untuk semua panggilan ke backend (mengikuti pola api.js dosen + Axios Tugas 4).
const BASE = import.meta.env.VITE_API_URL || '/api';
const API_KEY = import.meta.env.VITE_API_KEY || '';
const TOKEN_KEY = 'token';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t) => {
    try {
      localStorage.setItem(TOKEN_KEY, t);
    } catch {
      /* abaikan pada mode privat */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* abaikan */
    }
  },
};

// Dipanggil saat token ditolak server (401 kedaluwarsa / tidak valid)
let onUnauthorized = () => {};
export function setOnUnauthorized(fn) {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export const http = axios.create({
  baseURL: BASE,
  timeout: 10000,
});

// Request interceptor: kirim x-api-key (Tugas 3) dan Authorization Bearer JWT (Tugas 4)
http.interceptors.request.use((config) => {
  if (API_KEY) {
    config.headers['x-api-key'] = API_KEY;
  }
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function api(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();

  try {
    const res = await http.request({
      url: path,
      method,
      data: body,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    });

    if (res.status === 204) return null;
    return res.data;
  } catch (err) {
    if (!err.response) {
      throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend berjalan di localhost:3000.');
    }

    const { status, data } = err.response;
    const msg = data?.message || `Terjadi kesalahan (HTTP ${status})`;

    // Bila 401 disebabkan token JWT kedaluwarsa/tidak valid, logout otomatis
    if (status === 401 && token && !msg.toLowerCase().includes('api key')) {
      onUnauthorized();
    }

    throw new ApiError(status, msg, data?.detail);
  }
}

// Menyusun query string dan membuang nilai kosong
export function qs(params) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') s.set(k, v);
  }
  const str = s.toString();
  return str ? `?${str}` : '';
}
