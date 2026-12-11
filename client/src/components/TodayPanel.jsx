import { describeAction } from '../format.js';

export default function TodayPanel({ actions, onOpen, onFollowedUp }) {
  return (
    <section className="today" aria-labelledby="today-heading">
      <h2 id="today-heading">Do today</h2>
      {actions.length === 0 ? (
        <p>Nothing needs you today. Deadlines show up here 3 days before they are due.</p>
      ) : (
        <ol>
          {actions.map(({ application, action }) => {
            const { label, task } = describeAction(action, application.status);
            return (
              <li key={application._id}>
                <span className={`flag ${action.type}`}>{label}</span>
                <div className="what">
                  <strong>{task}</strong>
                  <span>{application.role}, {application.company}</span>
                </div>
                {action.type === 'follow-up' ? (
                  <button onClick={() => onFollowedUp(application)}>I followed up</button>
                ) : (
                  <button onClick={() => onOpen(application)}>Open</button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
