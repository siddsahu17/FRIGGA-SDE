// One number on the dashboard, such as "Interview: 2". Clicking it opens the matching list.
import { Link } from 'react-router';

/**
 * @param {object} props
 * @param {string} props.label
 * @param {number} props.value
 * @param {string} [props.status] the status to list; leave out for the total
 */
export default function StatCard({ label, value, status }) {
  return (
    <li>
      <Link
        to="/applications"
        state={{ status }}
        className={status ? 'card stat-card' : 'card stat-card stat-card-total'}
        style={status && { '--card-accent': `var(--status-${status})` }}
      >
        <span className="stat-label">{label}</span> <span className="stat-value">{value}</span>
      </Link>
    </li>
  );
}
