// The follow-ups due in the next 7 days.
import FollowUpDate from './FollowUpDate.jsx';
import StatusBadge from './StatusBadge.jsx';

/** @param {{ applications: object[] }} props sorted by follow-up date, soonest first */
export default function UpcomingFollowUps({ applications }) {
  if (applications.length === 0) return <p>Nothing to follow up on in the next 7 days.</p>;

  return (
    <ul className="follow-ups">
      {applications.map((application) => (
        <li key={application.id}>
          <div>
            <strong>{application.company}</strong>
            <p>{application.role}</p>
          </div>
          <StatusBadge status={application.status} />
          <FollowUpDate date={application.followUpDate} />
        </li>
      ))}
    </ul>
  );
}
