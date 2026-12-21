// Shown instead of a blank space when there is no data.

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.message
 * @param {import('react').ReactNode} [props.children] an optional button or link
 */
export default function EmptyState({ title, message, children }) {
  return (
    <section className="card centered stack">
      <h2>{title}</h2>
      <p>{message}</p>
      {children && <div>{children}</div>}
    </section>
  );
}
