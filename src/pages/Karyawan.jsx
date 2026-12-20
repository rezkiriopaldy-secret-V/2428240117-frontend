import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  LayoutGrid,
  List,
  MoreVertical,
  Mail,
  Phone,
  SlidersHorizontal,
  RotateCcw,
  Pencil,
  Trash2,
  Lock,
} from 'lucide-react';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import FormDialog from '../components/FormDialog.jsx';
import Pagination from '../components/Pagination.jsx';

const DEPARTEMEN_OPSI = [
  { value: '', label: 'Semua Departemen' },
  { value: 'IT', label: 'IT' },
  { value: 'Keuangan', label: 'Keuangan' },
  { value: 'HRD', label: 'HRD' },
];

const SORT_OPSI = [
  { value: 'nama:asc', label: 'Nama A–Z' },
  { value: 'nama:desc', label: 'Nama Z–A' },
  { value: 'gaji:desc', label: 'Gaji Tertinggi' },
  { value: 'gaji:asc', label: 'Gaji Terendah' },
  { value: 'nip:asc', label: 'NIP Naik' },
  { value: 'nip:desc', label: 'NIP Turun' },
  { value: 'createdAt:desc', label: 'Terbaru' },
];

const SEMUA_FIELD = ['nip', 'nama', 'jabatan', 'departemen', 'gaji', 'kontak'];

const AVATAR_TONES = [
  { bg: '#EAE3FC', fg: '#4D3299' },
  { bg: '#DEF4EA', fg: '#1D6B4A' },
  { bg: '#FDEBD6', fg: '#9A4D10' },
  { bg: '#E1EEFE', fg: '#1E54A6' },
  { bg: '#FCE4EC', fg: '#9C2750' },
];

const FIELDS_FORM = [
  { name: 'nip', label: 'NIP', required: true, placeholder: 'EMP-0050' },
  { name: 'nama', label: 'Nama Lengkap', required: true, placeholder: 'Andi Wijaya' },
  { name: 'jabatan', label: 'Jabatan', required: true, placeholder: 'Software Developer' },
  {
    name: 'departemen',
    label: 'Departemen (Referencing)',
    type: 'select',
    required: true,
    options: [
      { value: '', label: '— pilih departemen —' },
      { value: 'IT', label: 'IT' },
      { value: 'Keuangan', label: 'Keuangan' },
      { value: 'HRD', label: 'HRD' },
    ],
  },
  {
    name: 'gaji',
    label: 'Gaji Pokok (IDR)',
    type: 'number',
    required: true,
    min: 0,
    step: 100000,
    placeholder: '7500000',
  },
  {
    name: 'kontak.email',
    label: 'Email Kontak',
    type: 'email',
    required: true,
    placeholder: 'andi@example.com',
    section: 'Kontak Karyawan (State Bersarang · Embedded Document)',
  },
  {
    name: 'kontak.telepon',
    label: 'Telepon Kontak',
    type: 'text',
    required: true,
    placeholder: '081234567890',
    section: 'Kontak Karyawan (State Bersarang · Embedded Document)',
  },
];

function keForm(k) {
  return {
    nip: k?.nip ?? '',
    nama: k?.nama ?? '',
    jabatan: k?.jabatan ?? '',
    departemen: k?.departemen ?? '',
    gaji: k?.gaji !== undefined && k?.gaji !== null ? String(k.gaji) : '',
    kontak: {
      email: k?.kontak?.email ?? '',
      telepon: k?.kontak?.telepon ?? '',
    },
  };
}

function keBody(v) {
  return {
    nip: v.nip.trim().toUpperCase(),
    nama: v.nama.trim(),
    jabatan: v.jabatan.trim(),
    departemen: v.departemen,
    gaji: Number(v.gaji) || 0,
    kontak: {
      email: (v.kontak?.email || '').trim().toLowerCase(),
      telepon: (v.kontak?.telepon || '').trim(),
    },
  };
}

function validasiKaryawan(v) {
  const err = {};
  if (!/^EMP-\d{4,}$/i.test((v.nip || '').trim())) {
    err.nip = 'Format NIP wajib seperti EMP-0050.';
  }
  if (!v.nama || v.nama.trim().length < 3) {
    err.nama = 'Nama minimal 3 karakter.';
  }
  if (!v.jabatan || !v.jabatan.trim()) {
    err.jabatan = 'Jabatan wajib diisi.';
  }
  if (!v.departemen) {
    err.departemen = 'Departemen wajib dipilih.';
  }
  if (v.gaji === '' || Number.isNaN(Number(v.gaji)) || Number(v.gaji) < 0) {
    err.gaji = 'Gaji harus angka >= 0.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v.kontak?.email || '').trim())) {
    err['kontak.email'] = 'Format email kontak tidak valid.';
  }
  if (!/^[0-9+\-\s]{10,15}$/.test((v.kontak?.telepon || '').trim())) {
    err['kontak.telepon'] = 'Nomor telepon harus 10–15 digit.';
  }
  return err;
}

function formatRupiah(nilai) {
  if (nilai === undefined || nilai === null) return '—';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nilai);
}

function inisial(nama = '') {
  return (
    nama
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || 'KY'
  );
}

function pilihTone(seed = '') {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

export default function Karyawan() {
  const { punyaRole } = useAuth();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(null);
  const [aksiError, setAksiError] = useState(null);
  const [notif, setNotif] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [showFields, setShowFields] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);

  const sortParam = params.get('sort') || 'nama:asc';
  const [sortBy, order] = sortParam.split(':');

  const q = {
    page: params.get('page') || '1',
    limit: params.get('limit') || '10',
    departemen: params.get('departemen') || '',
    sort: sortParam,
    fields: params.get('fields') || '',
  };

  const fieldsAktif = q.fields
    ? q.fields.split(',').filter((f) => SEMUA_FIELD.includes(f))
    : SEMUA_FIELD;

  const queryBackend = {
    page: q.page,
    limit: q.limit,
    departemen: q.departemen,
    sortBy: sortBy || 'nama',
    order: order || 'asc',
    fields: q.fields,
  };

  const { data, error, loading, reload } = useApi(`/employees${qs(queryBackend)}`);

  const setQ = (perubahan) => {
    const baru = { ...q, ...perubahan };
    if (!('page' in perubahan)) baru.page = '1';
    setParams(Object.fromEntries(Object.entries(baru).filter(([, v]) => v !== '')));
  };

  const toggleField = (field) => {
    const sudah = fieldsAktif.includes(field);
    if (sudah && fieldsAktif.length === 1) return;
    const next = sudah ? fieldsAktif.filter((f) => f !== field) : [...fieldsAktif, field];
    setQ({ fields: next.length === SEMUA_FIELD.length ? '' : next.join(',') });
  };

  const tampilNotif = (pesan) => {
    setNotif(pesan);
    setTimeout(() => setNotif(''), 3200);
  };

  const pag = data?.pagination;
  const baris = data?.data ?? [];

  useEffect(() => {
    if (pag && baris.length === 0 && pag.page > 1 && pag.totalPages > 0) {
      setQ({ page: String(pag.totalPages) });
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tutup dropdown menu kartu saat klik di luar
  useEffect(() => {
    if (!menuOpenId) return;
    const tutup = () => setMenuOpenId(null);
    window.addEventListener('click', tutup);
    return () => window.removeEventListener('click', tutup);
  }, [menuOpenId]);

  const bolehTulis = punyaRole('user', 'admin');
  const bolehHapus = punyaRole('admin');
  const tampilKolom = (nama) => fieldsAktif.includes(nama);
  const adaFilter = Boolean(q.departemen || q.fields || q.sort !== 'nama:asc' || q.limit !== '10');

  const simpan = async (values) => {
    const item = form.item;
    await api(item ? `/employees/${item.id}` : '/employees', {
      method: item ? 'PUT' : 'POST',
      body: keBody(values),
    });
    setForm(null);
    tampilNotif(item ? 'Data karyawan berhasil diperbarui.' : 'Karyawan baru berhasil ditambahkan.');
    reload();
  };

  const hapus = async (k) => {
    setMenuOpenId(null);
    if (!window.confirm(`Hapus karyawan ${k.nama || k.id} (${k.nip || ''})?`)) return;
    setAksiError(null);
    try {
      await api(`/employees/${k.id}`, { method: 'DELETE' });
      tampilNotif(`Karyawan ${k.nama || k.id} berhasil dihapus.`);
      reload();
    } catch (err) {
      setAksiError(err);
    }
  };

  return (
    <div className="page-band-wrap">
      {/* Dark Hero Banner (menyatu dengan topbar seperti referensi) */}
      <section className="hero-dark">
        <div className="hero-inner">
          <div className="hero-top">
            <div className="hero-title-group">
              <h1>Employees</h1>
              {pag && <span className="hero-count">{pag.totalData}</span>}
            </div>

            {bolehTulis ? (
              <button
                type="button"
                className="btn-lavender"
                onClick={() => setForm({})}
              >
                <Plus size={16} />
                Add Employee
              </button>
            ) : (
              <Link to="/login" className="btn-lavender">
                Masuk untuk Kelola
              </Link>
            )}
          </div>

          {/* Baris Filter Pill Gelap + Tombol View Grid/List */}
          <div className="hero-controls">
            <div className="pill-filters">
              <select
                aria-label="Urutkan"
                className="dark-select"
                value={q.sort}
                onChange={(e) => setQ({ sort: e.target.value })}
              >
                {SORT_OPSI.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter Departemen"
                className="dark-select"
                value={q.departemen}
                onChange={(e) => setQ({ departemen: e.target.value })}
              >
                {DEPARTEMEN_OPSI.map((d) => (
                  <option key={d.value || 'all'} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Limit per halaman"
                className="dark-select"
                value={q.limit}
                onChange={(e) => setQ({ limit: e.target.value })}
              >
                {['2', '5', '10', '25'].map((n) => (
                  <option key={n} value={n}>
                    {n} / halaman
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={`dark-pill-btn ${showFields || q.fields ? 'active' : ''}`}
                onClick={() => setShowFields((s) => !s)}
              >
                <SlidersHorizontal size={13} />
                Fields ({fieldsAktif.length}/{SEMUA_FIELD.length})
              </button>

              {adaFilter && (
                <button
                  type="button"
                  className="dark-pill-btn"
                  onClick={() => setParams({})}
                  title="Reset semua filter"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>

            <div className="view-switch" role="group" aria-label="Mode tampilan">
              <button
                type="button"
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Tampilan Kartu"
                aria-label="Tampilan Kartu"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="Tampilan Tabel"
                aria-label="Tampilan Tabel"
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {showFields && (
            <div className="projection-drawer">
              <span className="proj-caption">Projection fields:</span>
              <div className="proj-chips">
                {SEMUA_FIELD.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`dark-chip ${tampilKolom(f) ? 'active' : ''}`}
                    onClick={() => toggleField(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Area Konten Overlap di atas Dark Banner */}
      <section className="content-overlap">
        {notif && <div className="sukses-box">{notif}</div>}
        <ErrorBox error={error || aksiError} />

        {loading ? (
          <div className="emp-grid">
            {Array.from({ length: Number(q.limit) > 5 ? 5 : Number(q.limit) }).map((_, i) => (
              <div key={i} className="emp-card skeleton-card" />
            ))}
          </div>
        ) : baris.length === 0 ? (
          <div className="kartu kosong">Tidak ada data karyawan yang cocok dengan filter.</div>
        ) : viewMode === 'grid' ? (
          <div className="emp-grid">
            {baris.map((k) => {
              const tone = pilihTone(k.nama || k.nip || k.id);
              const isOpen = menuOpenId === k.id;

              return (
                <article key={k.id} className="emp-card">
                  {bolehTulis && (
                    <div
                      className="card-menu-wrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="kebab-btn"
                        aria-label="Menu aksi"
                        onClick={() => setMenuOpenId(isOpen ? null : k.id)}
                      >
                        <MoreVertical size={16} />
                      </button>

                      {isOpen && (
                        <div className="card-popover">
                          <button
                            type="button"
                            className="popover-item"
                            onClick={() => {
                              setMenuOpenId(null);
                              setForm({ item: k });
                            }}
                          >
                            <Pencil size={14} />
                            Ubah Data
                          </button>

                          {bolehHapus ? (
                            <button
                              type="button"
                              className="popover-item danger"
                              onClick={() => hapus(k)}
                            >
                              <Trash2 size={14} />
                              Hapus (Admin)
                            </button>
                          ) : (
                            <div className="popover-item locked">
                              <Lock size={14} />
                              Hapus khusus Admin
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="emp-head">
                    <div
                      className="emp-avatar"
                      style={{ backgroundColor: tone.bg, color: tone.fg }}
                    >
                      {inisial(k.nama || k.nip)}
                    </div>

                    {tampilKolom('nama') && (
                      <h3 className="emp-name" title={k.nama}>
                        {k.nama ?? '—'}
                      </h3>
                    )}

                    {tampilKolom('jabatan') && (
                      <p className="emp-role" title={k.jabatan}>
                        {k.jabatan ?? '—'}
                      </p>
                    )}

                    {tampilKolom('nip') && (
                      <span className="status-pill">{k.nip ?? 'ACTIVE'}</span>
                    )}
                  </div>

                  {tampilKolom('kontak') && (
                    <div className="info-tile neutral">
                      <div className="contact-row" title={k.kontak?.email || '-'}>
                        <Mail size={13} />
                        <span>{k.kontak?.email || '—'}</span>
                      </div>
                      <div className="contact-row" title={k.kontak?.telepon || '-'}>
                        <Phone size={13} />
                        <span className="mono">{k.kontak?.telepon || '—'}</span>
                      </div>
                    </div>
                  )}

                  {(tampilKolom('departemen') || tampilKolom('gaji')) && (
                    <div className="info-tile lavender">
                      {tampilKolom('departemen') && (
                        <div className="meta-row">
                          <span className="meta-label">Department</span>
                          <strong className="meta-value">{k.departemen || '—'}</strong>
                        </div>
                      )}
                      {tampilKolom('gaji') && (
                        <div className="meta-row">
                          <span className="meta-label">Salary</span>
                          <strong className="meta-value mono">{formatRupiah(k.gaji)}</strong>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="kartu tabel-wrap">
            <table>
              <thead>
                <tr>
                  {tampilKolom('nip') && <th>NIP</th>}
                  {tampilKolom('nama') && <th>Nama</th>}
                  {tampilKolom('jabatan') && <th>Jabatan</th>}
                  {tampilKolom('departemen') && <th>Department</th>}
                  {tampilKolom('gaji') && <th className="kanan">Salary</th>}
                  {tampilKolom('kontak') && <th>Kontak (Embedded)</th>}
                  {bolehTulis && <th className="kanan">Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {baris.map((k) => (
                  <tr key={k.id}>
                    {tampilKolom('nip') && (
                      <td>
                        <span className="status-pill">{k.nip ?? '—'}</span>
                      </td>
                    )}
                    {tampilKolom('nama') && (
                      <td>
                        <strong>{k.nama ?? '—'}</strong>
                      </td>
                    )}
                    {tampilKolom('jabatan') && <td>{k.jabatan ?? '—'}</td>}
                    {tampilKolom('departemen') && (
                      <td>
                        <span className="dept-pill">{k.departemen || '—'}</span>
                      </td>
                    )}
                    {tampilKolom('gaji') && (
                      <td className="kanan mono">{formatRupiah(k.gaji)}</td>
                    )}
                    {tampilKolom('kontak') && (
                      <td className="kontak-cell">
                        <span>{k.kontak?.email || '—'}</span>
                        <small className="mono redup">{k.kontak?.telepon || ''}</small>
                      </td>
                    )}
                    {bolehTulis && (
                      <td className="kanan nowrap">
                        <button
                          type="button"
                          className="btn tipis kecil"
                          onClick={() => setForm({ item: k })}
                        >
                          Ubah
                        </button>
                        {bolehHapus && (
                          <>
                            {' '}
                            <button
                              type="button"
                              className="btn bahaya kecil"
                              onClick={() => hapus(k)}
                            >
                              Hapus
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pag && (
          <Pagination
            page={pag.page}
            totalPages={pag.totalPages}
            total={pag.totalData}
            onChange={(p) => setQ({ page: String(p) })}
          />
        )}
      </section>

      {form && (
        <FormDialog
          title={form.item ? 'Ubah Data Karyawan' : 'Tambah Karyawan Baru'}
          subtitle="Validasi sisi klien + nested state kontak.* sebelum dikirim ke POST/PUT /employees"
          fields={FIELDS_FORM}
          initial={keForm(form.item)}
          validate={validasiKaryawan}
          onSubmit={simpan}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
