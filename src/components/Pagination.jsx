export default function Pagination({ page, totalPages, total, onChange }) {
  if (!total) return null;
  const pages = totalPages <= 7 ? Array.from({ length: totalPages }, (_, i) => i + 1) : [];

  return (
    <div className="pagination">
      <span className="pagination-meta">
        Menampilkan halaman <b>{page}</b> dari <b>{totalPages}</b> &middot; Total <b>{total}</b> data
      </span>

      <div className="pagination-tombol">
        <button
          type="button"
          className="btn tipis kecil"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          &lsaquo; Sebelumnya
        </button>

        {pages.map((n) => (
          <button
            key={n}
            type="button"
            className={`btn kecil ${n === page ? 'utama' : 'tipis'}`}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}

        <button
          type="button"
          className="btn tipis kecil"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Berikutnya &rsaquo;
        </button>
      </div>
    </div>
  );
}
