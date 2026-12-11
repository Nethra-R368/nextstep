import { STATUSES, capitalise, formatDate, formatStipend } from '../format.js';

export default function ApplicationList({ applications, filtered, onStatus, onEdit, onDelete }) {
  if (applications.length === 0) {
    return (
      <p className="empty">
        {filtered
          ? 'No applications match. Clear the search or choose another status.'
          : 'No applications yet. Add the first one to start tracking.'}
      </p>
    );
  }

  return (
    <ul className="list">
      {applications.map((application) => (
        <li key={application._id}>
          <div className="who">
            <strong>{application.role}</strong>
            <span>
              {application.link ? (
                <a href={application.link} target="_blank" rel="noreferrer">{application.company}</a>
              ) : (
                application.company
              )}
            </span>
          </div>
          <dl>
            <div><dt>Pay</dt><dd>{formatStipend(application.stipend)}</dd></div>
            <div><dt>Deadline</dt><dd>{formatDate(application.deadline)}</dd></div>
          </dl>
          <div className="controls">
            <select
              aria-label={`Status of ${application.role} at ${application.company}`}
              className={application.status}
              value={application.status}
              onChange={(event) => onStatus(application, event.target.value)}
            >
              {STATUSES.map((value) => <option key={value} value={value}>{capitalise(value)}</option>)}
            </select>
            <button onClick={() => onEdit(application)} aria-label={`Edit ${application.role} at ${application.company}`}>Edit</button>
            <button onClick={() => onDelete(application)} aria-label={`Delete ${application.role} at ${application.company}`}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
