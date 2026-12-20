import { useEffect, useRef, useState } from 'react';
import ErrorBox from './ErrorBox.jsx';

// Membaca nilai field biasa ("nama") maupun bersarang ("kontak.email")
function ambilNilai(obj, path) {
  return path.split('.').reduce((acc, key) => (acc ? acc[key] : ''), obj) ?? '';
}

// Mengubah nilai field biasa maupun bersarang secara immutable
function ubahNilai(obj, path, value) {
  const keys = path.split('.');
  if (keys.length === 1) {
    return { ...obj, [keys[0]]: value };
  }
  const [head, ...rest] = keys;
  return {
    ...obj,
    [head]: ubahNilai(obj[head] || {}, rest.join('.'), value),
  };
}

// Dialog formulir generik memakai elemen HTML <dialog> (mengikuti pola dosen + validasi sisi klien)
export default function FormDialog({
  title,
  subtitle,
  fields,
  initial,
  validate,
  onSubmit,
  onClose,
}) {
  const ref = useRef(null);
  const [values, setValues] = useState(initial);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (dlg && !dlg.open) dlg.showModal();
    return () => {
      if (dlg && dlg.open) dlg.close();
    };
  }, []);

  const ubah = (name, v) => {
    setValues((s) => ubahNilai(s, name, v));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const kirim = async (e) => {
    e.preventDefault();
    setError(null);

    if (validate) {
      const errs = validate(values);
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        return;
      }
    }

    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  // Pisahkan field utama dan field bersarang (section)
  const mainFields = fields.filter((f) => !f.section);
  const groupedSections = [...new Set(fields.filter((f) => f.section).map((f) => f.section))];

  const renderField = (f) => {
    const val = ambilNilai(values, f.name);
    const errMsg = fieldErrors[f.name];

    return (
      <label key={f.name} htmlFor={f.name} className="field">
        <span>
          {f.label}
          {f.required && <i className="wajib"> *</i>}
        </span>

        {f.type === 'select' ? (
          <select
            id={f.name}
            value={val}
            className={errMsg ? 'invalid' : ''}
            onChange={(e) => ubah(f.name, e.target.value)}
          >
            {(f.options || []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={f.name}
            type={f.type || 'text'}
            value={val}
            placeholder={f.placeholder}
            className={errMsg ? 'invalid' : ''}
            min={f.min}
            step={f.step}
            onChange={(e) => ubah(f.name, e.target.value)}
          />
        )}

        {errMsg && <small className="field-err">{errMsg}</small>}
      </label>
    );
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <form onSubmit={kirim} noValidate>
        <div className="dialog-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="redup">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Tutup dialog"
            onClick={onClose}
            disabled={saving}
          >
            &times;
          </button>
        </div>

        <ErrorBox error={error} />

        <div className="dialog-grid">{mainFields.map(renderField)}</div>

        {groupedSections.map((sec) => (
          <fieldset key={sec} className="nested-group">
            <legend>{sec}</legend>
            <div className="dialog-grid">
              {fields.filter((f) => f.section === sec).map(renderField)}
            </div>
          </fieldset>
        ))}

        <div className="aksi-dialog">
          <button type="button" className="btn tipis" onClick={onClose} disabled={saving}>
            Batal
          </button>
          <button type="submit" className="btn utama" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan Data'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
