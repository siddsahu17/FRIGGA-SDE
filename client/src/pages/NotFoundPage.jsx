// Shown for addresses that do not exist.
import { Link } from 'react-router';

/** The 404 page. */
export default function NotFoundPage() {
  return (
    <section className="card centered">
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link to="/">Go to the dashboard</Link>
    </section>
  );
}
