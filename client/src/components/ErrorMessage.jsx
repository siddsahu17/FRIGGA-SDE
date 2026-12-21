// Shown when data could not be loaded.

/** @param {{ message: string, onRetry: () => void }} props */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <section className="card centered stack" role="alert">
      <h2>Something went wrong</h2>
      <p>{message}</p>
      <div>
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </section>
  );
}
