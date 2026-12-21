// Shown while data is loading.

/** A loading indicator that screen readers announce. */
export default function Spinner() {
  return (
    <div className="spinner-wrapper" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="visually-hidden">Loading…</span>
    </div>
  );
}
