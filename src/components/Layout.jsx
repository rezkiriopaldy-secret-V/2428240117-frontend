import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Users, KeyRound, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../auth.jsx';

const MENU = [
  { to: '/karyawan', label: 'Employees', icon: Users },
  { to: '/profil', label: 'Token JWT', icon: KeyRound },
];

function inisial(nama = '') {
  return (
    nama
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || 'U'
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const npm = import.meta.env.VITE_NPM || '2428240117';

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-wrap">
            <Link to="/karyawan" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
              </span>
              <span className="brand-name">KEPEGAWAIAN</span>
            </Link>
            <span className="npm-pill" title="Nomor Pokok Mahasiswa">
              NPM {npm}
            </span>
          </div>

          <nav className="menu" aria-label="Navigasi utama">
            {MENU.map((m) => {
              const Icon = m.icon;
              return (
                <NavLink
                  key={m.to}
                  to={m.to}
                  className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  <span>{m.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="akun">
            {user ? (
              <>
                <Link
                  to="/profil"
                  className="user-chip"
                  title={
                    user.berlakuSampai
                      ? `Token berlaku sampai ${new Date(user.berlakuSampai).toLocaleString('id-ID')}`
                      : undefined
                  }
                >
                  <span className="user-avatar">{inisial(user.nama || user.username)}</span>
                  <span className="user-meta">
                    <span className="user-name">{user.nama || user.username}</span>
                    <span className={`role-dot role-${user.role}`}>{user.role}</span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="icon-btn"
                  title="Keluar"
                  aria-label="Keluar"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="akun-guest">
                <Link className="btn-dark-pill" to="/register">
                  <UserPlus size={14} />
                  Register
                </Link>
                <Link className="btn-lavender-sm" to="/login">
                  <LogIn size={14} />
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main-wrap">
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
