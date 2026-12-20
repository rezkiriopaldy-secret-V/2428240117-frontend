import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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

// Data dari backend -> nilai formulir (mendukung state bersarang kontak.*)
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

// Nilai formulir -> body request POST/PUT ke API Tugas 3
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

// Validasi sisi klien untuk Form Karyawan (Kuis 3)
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

export default function Karyawan() {
  const { user, punyaRole } = useAuth();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(null); // null | {} | { item }
  const [aksiError, setAksiError] = useState(null);
  const [notif, setNotif] = useState('');

  // Status filter, sort, pagination, dan projection disimpan di URL (useSearchParams)
  const sortParam = params.get('sort') || 'nama:asc';
  const [sortBy, order] = sortParam.split(':');

  const q = {
    page: params.get('page') || '1',
    limit: params.get('limit') || '5',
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

  // Mundur satu halaman otomatis bila halaman terakhir kosong setelah hapus
  useEffect(() => {
    if (pag && baris.length === 0 && pag.page > 1 && pag.totalPages > 0) {
      setQ({ page: String(pag.totalPages) });
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const bolehTulis = punyaRole('user', 'admin');
  const bolehHapus = punyaRole('admin');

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

  const tampilKolom = (nama) => fieldsAktif.includes(nama);

  return (
    <section>
      <div className="judul-halaman">
        <div>
          <span className="eyebrow">Endpoint Utama · /employees</span>
          <h1>
            Data Karyawan{' '}
            {pag && <span className="count-pill">{pag.totalData}</span>}
          </h1>
          <p className="redup">
            Terhubung ke RESTful API Tugas 3 dengan filtering, sorting, pagination, dan projection.
          </p>
        </div>

        <div className="judul-aksi">
          {bolehTulis ? (
            <button type="button" className="btn utama" onClick={() => setForm({})}>
              + Tambah Karyawan
            </button>
          ) : (
            <span className="hint-pill">Masuk sebagai user/admin untuk mengelola data</span>
          )}
        </div>
      </div>

      {/* Ringkasan status peran & endpoint aktif */}
      <div className="stat-strip">
        <div className="stat-item">
          <span className="stat-label">Total Tercatat</span>
          <strong className="stat-val mono">{pag?.totalData ?? '—'}</strong>
        </div>
        <div className="stat-item">
          <span className="stat-label">Filter Departemen</span>
          <strong className="stat-val">{q.departemen || 'Semua'}</strong>
        </div>
        <div className="stat-item">
          <span className="stat-label">Sesi &amp; Hak Akses</span>
          <strong className="stat-val">
            {user
              ? `${user.username} (${bolehHapus ? 'CRUD Penuh' : 'Tanpa Hapus'})`
              : 'Tamu (Baca Saja)'}
          </strong>
        </div>
      </div>

      {/* Filter & Sorting (tersimpan di URL) */}
      <div className="kartu filter-panel">
        <div className="filter-grid">
          <label className="field">
            <span>Departemen</span>
            <select
              value={q.departemen}
              onChange={(e) => setQ({ departemen: e.target.value })}
            >
              {DEPARTEMEN_OPSI.map((d) => (
                <option key={d.value || 'all'} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Urutkan</span>
            <select value={q.sort} onChange={(e) => setQ({ sort: e.target.value })}>
              {SORT_OPSI.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Per Halaman</span>
            <select value={q.limit} onChange={(e) => setQ({ limit: e.target.value })}>
              {['2', '5', '10', '25'].map((n) => (
                <option key={n} value={n}>
                  {n} baris
                </option>
              ))}
            </select>
          </label>

          <div className="filter-reset">
            <button
              type="button"
              className="btn tipis"
              onClick={() => setParams({})}
            >
              Reset Filter
            </button>
          </div>
        </div>

        {/* Projection Chips */}
        <div className="projection-bar">
          <span className="proj-label">Projection (fields):</span>
          <div className="proj-chips">
            {SEMUA_FIELD.map((f) => (
              <button
                key={f}
                type="button"
                className={`chip ${tampilKolom(f) ? 'aktif' : ''}`}
                onClick={() => toggleField(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {notif && <div className="sukses-box">{notif}</div>}
      <ErrorBox error={error || aksiError} />

      {/* Tabel Data */}
      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr>
              {tampilKolom('nip') && <th>NIP</th>}
              {tampilKolom('nama') && <th>Nama</th>}
              {tampilKolom('jabatan') && <th>Jabatan</th>}
              {tampilKolom('departemen') && <th>Departemen</th>}
              {tampilKolom('gaji') && <th className="kanan">Gaji</th>}
              {tampilKolom('kontak') && <th>Kontak (Embedded)</th>}
              {bolehTulis && <th className="kanan">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {baris.map((k) => (
              <tr key={k.id}>
                {tampilKolom('nip') && <td className="mono">{k.nip ?? '—'}</td>}
                {tampilKolom('nama') && (
                  <td>
                    <strong>{k.nama ?? '—'}</strong>
                  </td>
                )}
                {tampilKolom('jabatan') && <td>{k.jabatan ?? '—'}</td>}
                {tampilKolom('departemen') && (
                  <td>
                    {k.departemen ? <span className="badge dept">{k.departemen}</span> : '—'}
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

        {loading && <p className="kosong">Memuat data karyawan&hellip;</p>}
        {!loading && !error && baris.length === 0 && (
          <p className="kosong">Tidak ada data karyawan yang cocok dengan filter.</p>
        )}
      </div>

      {pag && (
        <Pagination
          page={pag.page}
          totalPages={pag.totalPages}
          total={pag.totalData}
          onChange={(p) => setQ({ page: String(p) })}
        />
      )}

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
    </section>
  );
}
