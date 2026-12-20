import { useState } from 'react';
import { Copy, Check, ShieldCheck } from 'lucide-react';
import { tokenStore } from '../api.js';
import { decodeJwt, useAuth } from '../auth.jsx';

export default function Profil() {
  const { user, punyaRole } = useAuth();
  const [copied, setCopied] = useState(false);

  const token = tokenStore.get() || '';
  const payload = decodeJwt(token);
  const isAdmin = punyaRole('admin');

  const salinToken = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* abaikan */
    }
  };

  return (
    <div className="page-band-wrap">
      <section className="hero-dark">
        <div className="hero-inner">
          <div className="hero-top">
            <div className="hero-title-group">
              <h1>Akun Saya</h1>
              <span className={`hero-role-pill role-${user.role}`}>{user.role}</span>
            </div>

            <button type="button" className="btn-lavender" onClick={salinToken}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Tersalin' : 'Salin Token'}
            </button>
          </div>
        </div>
      </section>

      <section className="content-overlap">
        <div className="profil-grid">
          <div className="kartu">
            <div className="card-title-row">
              <ShieldCheck size={18} color="#7C5CE6" />
              <h2 className="subjudul">Informasi Akun</h2>
            </div>

            <div className="info-tile lavender" style={{ marginBottom: '0.85rem' }}>
              <div className="meta-row">
                <span className="meta-label">Username</span>
                <strong className="meta-value mono">{user.username}</strong>
              </div>
              <div className="meta-row">
                <span className="meta-label">Nama</span>
                <strong className="meta-value">{user.nama}</strong>
              </div>
              <div className="meta-row">
                <span className="meta-label">Email</span>
                <strong className="meta-value">{user.email || '—'}</strong>
              </div>
            </div>

            <div className="info-tile neutral">
              <div className="meta-row">
                <span className="meta-label">Hak Akses</span>
                <strong className="meta-value">
                  {isAdmin ? 'Admin (Akses Penuh)' : 'User (Tambah & Ubah)'}
                </strong>
              </div>
              <div className="meta-row">
                <span className="meta-label">Berlaku Hingga</span>
                <strong className="meta-value mono">
                  {user.berlakuSampai
                    ? new Date(user.berlakuSampai).toLocaleString('id-ID')
                    : '—'}
                </strong>
              </div>
              {user.alamat && (
                <div className="meta-row">
                  <span className="meta-label">Alamat</span>
                  <strong className="meta-value">
                    {[user.alamat.jalan, user.alamat.kota, user.alamat.provinsi, user.alamat.kodePos]
                      .filter(Boolean)
                      .join(', ')}
                  </strong>
                </div>
              )}
            </div>
          </div>

          <div className="kartu">
            <h2 className="subjudul" style={{ marginBottom: '0.75rem' }}>
              Sesi Aktif (JWT)
            </h2>
            <pre className="code-block" style={{ marginBottom: '0.85rem' }}>
              {JSON.stringify(payload, null, 2)}
            </pre>
            <div className="code-block raw-token">{token}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
