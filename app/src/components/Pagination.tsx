interface Props {
  page: number;        // 0-indexed
  totalPages: number;
  totalCount: number;
  pageSize: number;
  onChange: (page: number) => void;
}

function getPageRange(page: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const show = new Set(
    [0, 1, page - 1, page, page + 1, total - 2, total - 1].filter(
      (n) => n >= 0 && n < total
    )
  );
  const sorted = Array.from(show).sort((a, b) => a - b);
  const result: (number | null)[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) result.push(null);
    result.push(sorted[i]);
  }
  return result;
}

export function Pagination({ page, totalPages, totalCount, pageSize, onChange }: Props) {
  if (totalPages <= 1) return null;

  const from = page * pageSize + 1;
  const to = Math.min((page + 1) * pageSize, totalCount);

  return (
    <div className="pagination-wrap">
      <p className="pagination-info">
        {from}–{to} sur {totalCount} résultat{totalCount > 1 ? 's' : ''}
      </p>
      <nav className="pagination" aria-label="Pagination">
        <button
          className="pagination__btn"
          onClick={() => onChange(page - 1)}
          disabled={page === 0}
          aria-label="Page précédente"
        >
          ‹
        </button>

        {getPageRange(page, totalPages).map((p, i) =>
          p === null ? (
            <span key={`e-${i}`} className="pagination__ellipsis">…</span>
          ) : (
            <button
              key={p}
              className={`pagination__btn${p === page ? ' pagination__btn--active' : ''}`}
              onClick={() => onChange(p)}
              aria-current={p === page ? 'page' : undefined}
            >
              {p + 1}
            </button>
          )
        )}

        <button
          className="pagination__btn"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Page suivante"
        >
          ›
        </button>
      </nav>
    </div>
  );
}
