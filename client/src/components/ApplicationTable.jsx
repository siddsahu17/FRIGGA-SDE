// The applications as a table with edit and delete buttons.
import { formatDate } from '../utils/formatDate.js';
import FollowUpDate from './FollowUpDate.jsx';
import StatusBadge from './StatusBadge.jsx';

/**
 * @param {object} props
 * @param {object[]} props.applications
 * @param {(application: object) => void} props.onEdit
 * @param {(application: object) => void} props.onDelete
 */
export default function ApplicationTable({ applications, onEdit, onDelete }) {
  return (
    <div className="card table-wrapper">
      <table>
        <caption className="visually-hidden">Your applications</caption>
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Applied</th>
            <th scope="col">Follow-up</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application.id}>
              <th scope="row">
                {application.company}
                {application.location && <small>{application.location}</small>}
              </th>
              <td>
                {application.role}
                {application.jobLink && (
                  <small>
                    <a href={application.jobLink} target="_blank" rel="noreferrer">
                      Job post
                      <span className="visually-hidden">
                        {` for ${application.company} (opens in a new tab)`}
                      </span>
                    </a>
                  </small>
                )}
              </td>
              <td>
                <StatusBadge status={application.status} />
              </td>
              <td>{formatDate(application.appliedDate)}</td>
              <td>
                <FollowUpDate date={application.followUpDate} />
              </td>
              <td>
                <div className="actions">
                  <button
                    type="button"
                    className="button button-secondary"
                    aria-label={`Edit ${application.company}`}
                    onClick={() => onEdit(application)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="button button-danger-text"
                    aria-label={`Delete ${application.company}`}
                    onClick={() => onDelete(application)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
