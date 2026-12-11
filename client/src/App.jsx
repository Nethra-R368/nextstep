import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { todayString, downloadCsv } from './format.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import Filters from './components/Filters.jsx';
import TodayPanel from './components/TodayPanel.jsx';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, or the application being edited
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // goes up after each change, to load fresh data

  const refresh = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    // If the user types again, abort the older request so its late answer cannot
    // replace the newer one. The short delay avoids one request per key press.
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const [list, nextSummary] = await Promise.all([
          api.list({ status, search }, controller.signal),
          api.summary(todayString(), controller.signal),
        ]);
        setApplications(list);
        setSummary(nextSummary);
        setError('');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
      }
      setLoading(false);
    }, search ? 250 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [status, search, version]);

  async function save(values) {
    if (editing._id) await api.update(editing._id, values);
    else await api.create(values);
    setEditing(null);
    refresh();
  }

  // For one-click changes. Errors show at the top of the page.
  async function run(change) {
    try {
      await change();
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  function remove(application) {
    if (window.confirm(`Delete ${application.role} at ${application.company}? This cannot be undone.`)) {
      run(() => api.remove(application._id));
    }
  }

  return (
    <div className="page">
      <header className="top">
        <h1>NextStep</h1>
        <div className="top-actions">
          <button onClick={() => downloadCsv(applications)} disabled={applications.length === 0}>Download CSV</button>
          <button className="primary" onClick={() => setEditing({})}>Add application</button>
        </div>
      </header>

      {error && (
        <div className="error" role="alert">
          <span>{error}</span>
          <button onClick={refresh}>Try again</button>
        </div>
      )}

      {loading ? (
        <p className="muted">Loading your applications…</p>
      ) : (
        summary && (
          <main>
            <TodayPanel
              actions={summary.actions}
              onOpen={setEditing}
              onFollowedUp={(application) => run(() => api.followUp(application._id))}
            />
            <section aria-labelledby="all-heading">
              <h2 id="all-heading">All applications</h2>
              <Filters counts={summary.counts} status={status} onStatus={setStatus} search={search} onSearch={setSearch} />
              <ApplicationList
                applications={applications}
                filtered={Boolean(status || search)}
                onStatus={(application, next) => run(() => api.update(application._id, { status: next }))}
                onEdit={setEditing}
                onDelete={remove}
              />
            </section>
          </main>
        )
      )}

      {editing && <ApplicationForm application={editing} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  );
}
