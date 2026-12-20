import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const MENU = [
  { to: '/karyawan', label: 'Karyawan' },
  { to: '/profil', label: 'Profil & JWT' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const npm = import.meta.env.VITE_NPM || '2428240117';
  const appName = import.meta.env.VITE_APP_NAME || 'Direktori Kepegawaian';

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-wrap">
            <Link to="/karyawan" className="brand">
              <span className="brand-dot" aria-hidden="true" />
              <span>{appName}</span>
            </Link>
            <span className="npm-stamp" title="Nomor Pokok Mahasiswa">
              NPM {npm}
            </span>
          </div>

          <nav className="menu" aria-label="Navigasi utama">
            {MENU.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                {m.label}
              </NavLink>
            ))}
          </nav>

          <div className="akun">
            {user ? (
              <>
                <span
                  className="nama-user"
                  title={
                    user.berlakuSampai
                      ? `Token berlaku sampai ${new Date(user.berlakuSampai).toLocaleString('id-ID')}`
                      : undefined
                  }
                >
                  <span className="user-handle">{user.username}</span>
                  <span className={`badge role-${user.role}`}>{user.role}</span>
                </span>
                <button
                  type="button"
                  className="btn tipis kecil"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  Keluar
                </button>
              </>
            ) : (
              <div className="akun-guest">
                <Link className="btn tipis kecil" to="/register">
                  Daftar
                </Link>
                <Link className="btn utama kecil" to="/login">
                  Masuk
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="konten">
        <Outlet />
      </main>

      <footer className="kaki">
        <div className="kaki-inner">
          <span>PAW II &mdash; Kuis 2, Kuis 3 &amp; Tugas 4</span>
          <span className="mono">NPM {npm} &middot; React + Vite + Axios + JWT</span>
        </div>
      </footer>
    </div>
  );
}
