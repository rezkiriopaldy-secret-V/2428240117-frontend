import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

// Komponen pelindung rute yang wajib login (Pertemuan 4 & Tugas 4)
export default function WajibLogin({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="kosong">Memeriksa sesi login&hellip;</p>;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
          info: 'Silakan masuk terlebih dahulu untuk mengakses halaman tersebut.',
        }}
      />
    );
  }

  return children;
}
