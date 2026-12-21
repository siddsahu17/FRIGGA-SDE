// The landing page after logging in: the pipeline at a glance and what needs attention.
import { Link } from 'react-router';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusChart from '../components/StatusChart.jsx';
import UpcomingFollowUps from '../components/UpcomingFollowUps.jsx';
import { useStats } from '../hooks/useStats.js';
import { STATUSES } from '../utils/constants.js';
import '../styles/dashboard.css';

function DashboardContent({ stats }) {
  if (stats.total === 0) {
    return (
      <EmptyState
        title="Welcome to ApplyTrack"
        message="Your pipeline and follow-ups will appear here once you add an application."
      >
        <Link to="/applications" state={{ openForm: true }} className="button button-link">
          Add your first application
        </Link>
      </EmptyState>
    );
  }

  return (
    <>
      <ul className="stat-grid">
        <StatCard label="Total" value={stats.total} />
        {STATUSES.map(({ value, label }) => (
          <StatCard key={value} status={value} label={label} value={stats.byStatus[value]} />
        ))}
      </ul>
      <div className="dashboard-columns">
        <section className="card stack">
          <h2>Applications by status</h2>
          <StatusChart byStatus={stats.byStatus} />
        </section>
        <section className="card stack">
          <h2>Upcoming follow-ups (next 5)</h2>
          <UpcomingFollowUps applications={stats.upcomingFollowUps} />
        </section>
      </div>
    </>
  );
}

/** The dashboard, with its loading, error and empty states. */
export default function DashboardPage() {
  const { stats, error, isLoading, retry } = useStats();

  return (
    <div className="stack">
      <h1>Dashboard</h1>
      {isLoading && <Spinner />}
      {!isLoading && error && <ErrorMessage message={error.message} onRetry={retry} />}
      {!isLoading && stats && <DashboardContent stats={stats} />}
    </div>
  );
}
