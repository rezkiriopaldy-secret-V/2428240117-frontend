import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import WajibLogin from './components/WajibLogin.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Karyawan from './pages/Karyawan.jsx';
import Profil from './pages/Profil.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/karyawan" replace />} />
        <Route path="/karyawan" element={<Karyawan />} />
        <Route
          path="/profil"
          element={
            <WajibLogin>
              <Profil />
            </WajibLogin>
          }
        />
        <Route path="*" element={<p className="kosong">Halaman tidak ditemukan.</p>} />
      </Route>
    </Routes>
  );
}
