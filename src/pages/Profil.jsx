import { useState } from 'react';
import { tokenStore } from '../api.js';
import { decodeJwt, useAuth } from '../auth.jsx';

// Halaman terproteksi WajibLogin (/profil) — bukti Tugas 4 Axios & JWT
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
    <section>
      <div className="judul-halaman">
        <div>
          <span className="eyebrow">Halaman Wajib Login · Tugas 4</span>
          <h1>Profil &amp; Inspektor Token JWT</h1>
          <p className="redup">
            Token tersimpan di <code>localStorage.token</code> dan otomatis dikirim pada header{' '}
            <code>Authorization: Bearer &lt;token&gt;</code> oleh interceptor Axios.
          </p>
        </div>
      </div>

      <div className="profil-grid">
        <div className="kartu">
          <h2 className="subjudul">Identitas Pengguna</h2>
          <dl className="detail-list">
            <div>
              <dt>Username</dt>
              <dd className="mono">{user.username}</dd>
            </div>
            <div>
              <dt>Nama Lengkap</dt>
              <dd>{user.nama}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email || '—'}</dd>
            </div>
            <div>
              <dt>Peran (Role)</dt>
              <dd>
                <span className={`badge role-${user.role}`}>{user.role}</span>
              </dd>
            </div>
            <div>
              <dt>Izin Hapus Data</dt>
              <dd>{isAdmin ? 'Diizinkan (Khusus Admin)' : 'Dibatasi (Hanya Tambah & Ubah)'}</dd>
            </div>
            <div>
              <dt>Berlaku Sampai</dt>
              <dd className="mono">
                {user.berlakuSampai
                  ? new Date(user.berlakuSampai).toLocaleString('id-ID')
                  : '—'}
              </dd>
            </div>
            {user.alamat && (
              <div>
                <dt>Alamat (Nested)</dt>
                <dd>
                  {[user.alamat.jalan, user.alamat.kota, user.alamat.provinsi, user.alamat.kodePos]
                    .filter(Boolean)
                    .join(', ')}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="kartu">
          <h2 className="subjudul">Payload JWT (Decoded)</h2>
          <pre className="code-block">{JSON.stringify(payload, null, 2)}</pre>
        </div>
      </div>

      <div className="kartu" style={{ marginTop: '1.1rem' }}>
        <div className="token-head">
          <h2 className="subjudul" style={{ margin: 0 }}>
            Raw Token JWT (<code>localStorage.getItem(&apos;token&apos;)</code>)
          </h2>
          <button type="button" className="btn tipis kecil" onClick={salinToken}>
            {copied ? 'Tersalin!' : 'Salin Token'}
          </button>
        </div>
        <div className="code-block raw-token">{token}</div>
      </div>
    </section>
  );
}
