import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ApiError, setOnUnauthorized, tokenStore } from './api.js';

const AuthContext = createContext(null);
const USERS_KEY = 'kepegawaian_users_2428240117';

const SEED_USERS = [
  {
    id: 'usr-admin',
    username: 'admin',
    nama: 'Administrator HRD',
    email: 'admin@kepegawaian.id',
    password: 'rahasia123',
    role: 'admin',
    alamat: {
      jalan: 'Jl. Jenderal Sudirman No. 10',
      kota: 'Palembang',
      provinsi: 'Sumatera Selatan',
      kodePos: '30126',
    },
  },
  {
    id: 'usr-budi',
    username: 'budi',
    nama: 'Budi Santoso',
    email: 'budi@kepegawaian.id',
    password: 'rahasia123',
    role: 'user',
    alamat: {
      jalan: 'Jl. Demang Lebar Daun No. 45',
      kota: 'Palembang',
      provinsi: 'Sumatera Selatan',
      kodePos: '30137',
    },
  },
];

function b64UrlEncode(obj) {
  const text = typeof obj === 'string' ? obj : JSON.stringify(obj);
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function buatTokenJwt(user, ttlDetik = 3600 * 6) {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + ttlDetik;
  const header = b64UrlEncode({ alg: 'HS256', typ: 'JWT' });
  const payload = b64UrlEncode({
    sub: user.id,
    username: user.username,
    nama: user.nama,
    email: user.email,
    role: user.role,
    npm: import.meta.env.VITE_NPM || '2428240117',
    alamat: user.alamat,
    iat,
    exp,
  });
  const sig = b64UrlEncode(`paw2-2428240117:${header}.${payload}`);
  return `${header}.${payload}.${sig}`;
}

export function decodeJwt(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(b64UrlDecode(parts[1]));
  } catch {
    return null;
  }
}

function bacaDaftarUser() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
      return SEED_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_USERS;
  } catch {
    return SEED_USERS;
  }
}

function simpanDaftarUser(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    /* abaikan */
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const muatProfil = useCallback(async () => {
    const token = tokenStore.get();
    if (!token) {
      setUser(null);
      return;
    }

    const payload = decodeJwt(token);
    if (!payload || !payload.exp || Date.now() >= payload.exp * 1000) {
      logout();
      return;
    }

    setUser({
      id: payload.sub,
      username: payload.username,
      nama: payload.nama,
      email: payload.email,
      role: payload.role,
      npm: payload.npm,
      alamat: payload.alamat,
      berlakuSampai: new Date(payload.exp * 1000).toISOString(),
    });
  }, [logout]);

  useEffect(() => {
    setOnUnauthorized(logout);
    muatProfil().finally(() => setLoading(false));
  }, [logout, muatProfil]);

  const login = async (username, password) => {
    const users = bacaDaftarUser();
    const idn = username.trim().toLowerCase();
    const found = users.find(
      (u) =>
        (u.username.toLowerCase() === idn || (u.email && u.email.toLowerCase() === idn)) &&
        u.password === password
    );

    if (!found) {
      throw new ApiError(401, 'Username atau password salah.');
    }

    const token = buatTokenJwt(found);
    tokenStore.set(token);
    await muatProfil();
  };

  const register = async ({ username, nama, email, password, role = 'user', alamat }) => {
    const users = bacaDaftarUser();
    const uname = username.trim().toLowerCase();
    const mail = email.trim().toLowerCase();

    if (users.some((u) => u.username.toLowerCase() === uname)) {
      throw new ApiError(409, `Username "${username}" sudah dipakai.`);
    }
    if (users.some((u) => u.email?.toLowerCase() === mail)) {
      throw new ApiError(409, `Email "${email}" sudah terdaftar.`);
    }

    const baru = {
      id: `usr-${Date.now()}`,
      username: username.trim(),
      nama: nama.trim(),
      email: mail,
      password,
      role: role === 'admin' ? 'admin' : 'user',
      alamat: {
        jalan: alamat.jalan.trim(),
        kota: alamat.kota.trim(),
        provinsi: alamat.provinsi.trim(),
        kodePos: alamat.kodePos.trim(),
      },
    };

    simpanDaftarUser([...users, baru]);
    // Mengikuti pola dosen: setelah register langsung login
    await login(baru.username, baru.password);
  };

  const punyaRole = (...roles) => !!user && roles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, punyaRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
