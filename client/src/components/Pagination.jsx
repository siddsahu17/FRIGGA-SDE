// Previous and next buttons for a list split into pages.

/**
 * @param {object} props
 * @param {{ page: number, total: number, totalPages: number }} props.pagination
 * @param {(page: number) => void} props.onPageChange
 */
export default function Pagination({ pagination, onPageChange }) {
  const { page, total, totalPages } = pagination;
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pages">
      <button
        type="button"
        className="button button-secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span>
        Page {page} of {totalPages} ({total} applications)
      </span>
      <button
        type="button"
        className="button button-secondary"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
