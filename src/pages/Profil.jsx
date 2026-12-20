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
              <h1>Profil &amp; Token JWT</h1>
              <span className={`hero-role-pill role-${user.role}`}>{user.role}</span>
            </div>

            <button type="button" className="btn-lavender" onClick={salinToken}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Token Tersalin' : 'Salin JWT'}
            </button>
          </div>
          <p className="hero-sub">
            Halaman terproteksi <code>WajibLogin</code> &mdash; token disimpan di{' '}
            <code>localStorage.token</code> dan dikirim otomatis oleh interceptor Axios pada header{' '}
            <code>Authorization: Bearer</code>.
          </p>
        </div>
      </section>

      <section className="content-overlap">
        <div className="profil-grid">
          <div className="kartu">
            <div className="card-title-row">
              <ShieldCheck size={18} color="#7C5CE6" />
              <h2 className="subjudul">Identitas Pengguna</h2>
            </div>

            <div className="info-tile lavender" style={{ marginBottom: '0.85rem' }}>
              <div className="meta-row">
                <span className="meta-label">Username</span>
                <strong className="meta-value mono">{user.username}</strong>
              </div>
              <div className="meta-row">
                <span className="meta-label">Nama Lengkap</span>
                <strong className="meta-value">{user.nama}</strong>
              </div>
              <div className="meta-row">
                <span className="meta-label">Email</span>
                <strong className="meta-value">{user.email || '—'}</strong>
              </div>
            </div>

            <div className="info-tile neutral">
              <div className="meta-row">
                <span className="meta-label">Hak Hapus</span>
                <strong className="meta-value">
                  {isAdmin ? 'Diizinkan (Admin)' : 'Dibatasi (Khusus Admin)'}
                </strong>
              </div>
              <div className="meta-row">
                <span className="meta-label">Berlaku Sampai</span>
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
              Payload JWT (Decoded)
            </h2>
            <pre className="code-block">{JSON.stringify(payload, null, 2)}</pre>
          </div>
        </div>

        <div className="kartu" style={{ marginTop: '1.1rem' }}>
          <h2 className="subjudul" style={{ marginBottom: '0.65rem' }}>
            Raw Token JWT (<code>localStorage.getItem(&apos;token&apos;)</code>)
          </h2>
          <div className="code-block raw-token">{token}</div>
        </div>
      </section>
    </div>
  );
}
