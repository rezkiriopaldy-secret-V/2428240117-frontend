import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Users, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../auth.jsx';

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
            <span className="npm-pill">NPM {npm}</span>
          </div>

          <nav className="menu" aria-label="Navigasi utama">
            <NavLink
              to="/karyawan"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Users size={15} />
              <span>Employees</span>
            </NavLink>
          </nav>

          <div className="akun">
            {user ? (
              <>
                <NavLink
                  to="/profil"
                  className={({ isActive }) => `user-chip ${isActive ? 'active' : ''}`}
                  title={
                    user.berlakuSampai
                      ? `Sesi aktif hingga ${new Date(user.berlakuSampai).toLocaleString('id-ID')}`
                      : 'Lihat akun'
                  }
                >
                  <span className="user-avatar">{inisial(user.nama || user.username)}</span>
                  <span className="user-meta">
                    <span className="user-name">{user.nama || user.username}</span>
                    <span className={`role-dot role-${user.role}`}>{user.role}</span>
                  </span>
                </NavLink>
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
                  Daftar
                </Link>
                <Link className="btn-lavender-sm" to="/login">
                  <LogIn size={14} />
                  Masuk
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main-wrap">
        <Outlet />
      </main>
    </div>
  );
}
