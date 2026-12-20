import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import ErrorBox from '../components/ErrorBox.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KODEPOS_RE = /^\d{5}$/;

const INIT_REGISTER = {
  username: '',
  nama: '',
  email: '',
  password: '',
  konfirmasiPassword: '',
  role: 'user',
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
    kodePos: '',
  },
};

function validasiRegister(f) {
  const err = {};
  if (!f.username.trim() || f.username.trim().length < 3) {
    err.username = 'Username minimal 3 karakter.';
  }
  if (!f.nama.trim() || f.nama.trim().length < 3) {
    err.nama = 'Nama lengkap minimal 3 karakter.';
  }
  if (!f.email.trim() || !EMAIL_RE.test(f.email.trim())) {
    err.email = 'Format email tidak valid.';
  }
  if (!f.password || f.password.length < 8) {
    err.password = 'Password minimal 8 karakter.';
  }
  if (f.konfirmasiPassword !== f.password) {
    err.konfirmasiPassword = 'Konfirmasi password tidak cocok.';
  }
  if (!f.alamat.jalan.trim()) {
    err['alamat.jalan'] = 'Nama jalan wajib diisi.';
  }
  if (!f.alamat.kota.trim()) {
    err['alamat.kota'] = 'Kota wajib diisi.';
  }
  if (!f.alamat.provinsi.trim()) {
    err['alamat.provinsi'] = 'Provinsi wajib diisi.';
  }
  if (!KODEPOS_RE.test(f.alamat.kodePos.trim())) {
    err['alamat.kodePos'] = 'Kode pos harus 5 digit angka.';
  }
  return err;
}

// Formulir bersama untuk halaman Masuk dan Daftar (pola AuthForm dosen + nested state Kuis 3)
export default function AuthForm({ mode }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const npm = import.meta.env.VITE_NPM || '2428240117';
  const appName = import.meta.env.VITE_APP_NAME || 'Direktori Kepegawaian';

  const daftar = mode === 'register';
  const tujuan = location.state?.from || '/karyawan';
  const infoBanner = location.state?.info || '';

  const [form, setForm] = useState(INIT_REGISTER);
  const [fieldErr, setFieldErr] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={tujuan} replace />;

  const ubah = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErr[name]) setFieldErr((p) => ({ ...p, [name]: undefined }));
  };

  // Handler state bersarang alamat.* (Kuis 3)
  const ubahAlamat = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      alamat: {
        ...prev.alamat,
        [name]: value,
      },
    }));
    const key = `alamat.${name}`;
    if (fieldErr[key]) setFieldErr((p) => ({ ...p, [key]: undefined }));
  };

  const isiDemo = (username) => {
    setForm((prev) => ({ ...prev, username, password: 'rahasia123' }));
    setError(null);
    setFieldErr({});
  };

  const kirim = async (e) => {
    e.preventDefault();
    setError(null);

    if (daftar) {
      const errs = validasiRegister(form);
      if (Object.keys(errs).length > 0) {
        setFieldErr(errs);
        return;
      }
    } else {
      const errs = {};
      if (!form.username.trim()) errs.username = 'Username wajib diisi.';
      if (!form.password) errs.password = 'Password wajib diisi.';
      if (Object.keys(errs).length > 0) {
        setFieldErr(errs);
        return;
      }
    }

    setBusy(true);
    try {
      if (daftar) {
        await register(form);
      } else {
        await login(form.username, form.password);
      }
      navigate(tujuan, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-manifesto">
        <div className="manifesto-top">
          <span className="npm-stamp invert">NPM {npm}</span>
          <span className="manifesto-tag">PAW II &middot; EXPRESS + REACT</span>
        </div>

        <div className="manifesto-body">
          <h1>{appName}</h1>
          <p>
            Antarmuka manajemen data karyawan terhubung ke RESTful API MongoDB dengan autentikasi
            stateless JWT, validasi formulir bersarang, dan kontrol akses berbasis peran.
          </p>

          <dl className="manifesto-specs">
            <div>
              <dt>Build Tool</dt>
              <dd>Vite + React Router + Proxy</dd>
            </div>
            <div>
              <dt>Klien HTTP</dt>
              <dd>Axios Interceptor + Bearer JWT</dd>
            </div>
            <div>
              <dt>Hak Akses</dt>
              <dd>User (Tulis) &middot; Admin (Hapus)</dd>
            </div>
          </dl>
        </div>

        <div className="manifesto-foot mono">
          localhost:5173 &rarr; /api &rarr; localhost:3000/employees
        </div>
      </aside>

      <section className="auth-panel">
        <form className={`auth-form ${daftar ? 'wide' : ''}`} onSubmit={kirim} noValidate>
          <div className="auth-heading">
            <span className="eyebrow">{daftar ? 'Kuis 3 · Registrasi' : 'Tugas 4 · Autentikasi JWT'}</span>
            <h2>{daftar ? 'Daftar Akun Baru' : 'Masuk ke Direktori'}</h2>
            <p className="redup">
              {daftar
                ? 'Lengkapi identitas dan alamat domisili (state bersarang).'
                : 'Masukkan kredensial untuk memperoleh token JWT.'}
            </p>
          </div>

          {infoBanner && <div className="info-box">{infoBanner}</div>}
          <ErrorBox error={error} />

          <div className={daftar ? 'dialog-grid' : ''}>
            <label className="field">
              <span>
                Username <i className="wajib">*</i>
              </span>
              <input
                name="username"
                value={form.username}
                onChange={ubah}
                placeholder={daftar ? 'mis. rezki' : 'admin atau budi'}
                autoComplete="username"
                className={fieldErr.username ? 'invalid' : ''}
                autoFocus
              />
              {fieldErr.username && <small className="field-err">{fieldErr.username}</small>}
            </label>

            {daftar && (
              <>
                <label className="field">
                  <span>
                    Nama Lengkap <i className="wajib">*</i>
                  </span>
                  <input
                    name="nama"
                    value={form.nama}
                    onChange={ubah}
                    placeholder="Rezki Riopaldy"
                    className={fieldErr.nama ? 'invalid' : ''}
                  />
                  {fieldErr.nama && <small className="field-err">{fieldErr.nama}</small>}
                </label>

                <label className="field">
                  <span>
                    Email <i className="wajib">*</i>
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={ubah}
                    placeholder="rezki@example.com"
                    className={fieldErr.email ? 'invalid' : ''}
                  />
                  {fieldErr.email && <small className="field-err">{fieldErr.email}</small>}
                </label>

                <label className="field">
                  <span>Peran Akun</span>
                  <select name="role" value={form.role} onChange={ubah}>
                    <option value="user">User (Tambah &amp; Ubah)</option>
                    <option value="admin">Admin (Tambah, Ubah &amp; Hapus)</option>
                  </select>
                </label>
              </>
            )}

            <label className="field">
              <span>
                Password <i className="wajib">*</i>
              </span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={ubah}
                placeholder={daftar ? 'Minimal 8 karakter' : '••••••••'}
                autoComplete={daftar ? 'new-password' : 'current-password'}
                className={fieldErr.password ? 'invalid' : ''}
              />
              {fieldErr.password && <small className="field-err">{fieldErr.password}</small>}
            </label>

            {daftar && (
              <label className="field">
                <span>
                  Konfirmasi Password <i className="wajib">*</i>
                </span>
                <input
                  type="password"
                  name="konfirmasiPassword"
                  value={form.konfirmasiPassword}
                  onChange={ubah}
                  placeholder="Ulangi password"
                  autoComplete="new-password"
                  className={fieldErr.konfirmasiPassword ? 'invalid' : ''}
                />
                {fieldErr.konfirmasiPassword && (
                  <small className="field-err">{fieldErr.konfirmasiPassword}</small>
                )}
              </label>
            )}
          </div>

          {daftar && (
            <fieldset className="nested-group">
              <legend>Alamat Domisili (State Bersarang: alamat.*)</legend>
              <div className="dialog-grid">
                <label className="field">
                  <span>
                    Jalan <i className="wajib">*</i>
                  </span>
                  <input
                    name="jalan"
                    value={form.alamat.jalan}
                    onChange={ubahAlamat}
                    placeholder="Jl. Jenderal Sudirman No. 12"
                    className={fieldErr['alamat.jalan'] ? 'invalid' : ''}
                  />
                  {fieldErr['alamat.jalan'] && (
                    <small className="field-err">{fieldErr['alamat.jalan']}</small>
                  )}
                </label>

                <label className="field">
                  <span>
                    Kota <i className="wajib">*</i>
                  </span>
                  <input
                    name="kota"
                    value={form.alamat.kota}
                    onChange={ubahAlamat}
                    placeholder="Palembang"
                    className={fieldErr['alamat.kota'] ? 'invalid' : ''}
                  />
                  {fieldErr['alamat.kota'] && (
                    <small className="field-err">{fieldErr['alamat.kota']}</small>
                  )}
                </label>

                <label className="field">
                  <span>
                    Provinsi <i className="wajib">*</i>
                  </span>
                  <input
                    name="provinsi"
                    value={form.alamat.provinsi}
                    onChange={ubahAlamat}
                    placeholder="Sumatera Selatan"
                    className={fieldErr['alamat.provinsi'] ? 'invalid' : ''}
                  />
                  {fieldErr['alamat.provinsi'] && (
                    <small className="field-err">{fieldErr['alamat.provinsi']}</small>
                  )}
                </label>

                <label className="field">
                  <span>
                    Kode Pos (5 digit) <i className="wajib">*</i>
                  </span>
                  <input
                    name="kodePos"
                    maxLength={5}
                    value={form.alamat.kodePos}
                    onChange={ubahAlamat}
                    placeholder="30126"
                    className={fieldErr['alamat.kodePos'] ? 'invalid' : ''}
                  />
                  {fieldErr['alamat.kodePos'] && (
                    <small className="field-err">{fieldErr['alamat.kodePos']}</small>
                  )}
                </label>
              </div>
            </fieldset>
          )}

          <button type="submit" className="btn utama lebar" disabled={busy}>
            {busy ? 'Memproses…' : daftar ? 'Daftar & Masuk' : 'Masuk'}
          </button>

          {!daftar && (
            <div className="demo-box">
              <span className="redup">Isi cepat akun pengujian:</span>
              <div className="demo-actions">
                <button
                  type="button"
                  className="btn tipis kecil"
                  onClick={() => isiDemo('admin')}
                >
                  admin (role: admin)
                </button>
                <button
                  type="button"
                  className="btn tipis kecil"
                  onClick={() => isiDemo('budi')}
                >
                  budi (role: user)
                </button>
              </div>
            </div>
          )}

          <p className="auth-switch redup">
            {daftar ? (
              <>
                Sudah punya akun? <Link to="/login">Masuk</Link>
              </>
            ) : (
              <>
                Belum punya akun? <Link to="/register">Daftar</Link>
              </>
            )}
            {' · '}
            <Link to="/karyawan">Lihat data tanpa masuk</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
