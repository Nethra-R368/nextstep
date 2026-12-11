export const STATUSES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected'];

export const capitalise = (text) => text[0].toUpperCase() + text.slice(1);

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function todayString(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDate(value) {
  if (!value) return 'None';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatStipend(value) {
  return value == null ? 'Not listed' : `₹${value.toLocaleString('en-IN')} a month`;
}

const TASKS = { saved: 'Apply', assessment: 'Finish the assessment', interview: 'Prepare for the interview' };

export function describeAction({ type, days }, status) {
  switch (type) {
    case 'overdue':
      return { label: `${plural(days, 'day')} late`, task: 'Ask for more time, or close it' };
    case 'due-today':
      return { label: 'Due today', task: TASKS[status] };
    case 'due-soon':
      return { label: `${plural(days, 'day')} left`, task: TASKS[status] };
    default:
      return { label: `Quiet for ${plural(days, 'day')}`, task: 'Send a follow-up' };
  }
}

function escapeCsv(value) {
  if (value == null) return '';
  let string = String(value);
  // Excel runs text that starts with these as a formula. A leading ' keeps it as text.
  if (/^[=+\-@\t\r]/.test(string)) string = `'${string}`;
  return /[",\r\n]/.test(string) ? `"${string.replace(/"/g, '""')}"` : string;
}

export function applicationsToCsv(applications) {
  const headers = ['Company', 'Role', 'Status', 'Stipend', 'Link', 'Deadline', 'Last Activity', 'Notes'];
  const rows = applications.map((app) => [
    escapeCsv(app.company),
    escapeCsv(app.role),
    escapeCsv(app.status),
    escapeCsv(app.stipend),
    escapeCsv(app.link),
    escapeCsv(app.deadline),
    escapeCsv(app.lastActivity),
    escapeCsv(app.notes),
  ]);
  return [headers, ...rows].map((row) => row.join(',')).join('\n');
}

export function downloadCsv(applications, filename = 'applications.csv') {
  const csv = applicationsToCsv(applications);
  // The \uFEFF mark tells Excel the file is UTF-8, so ₹ and Indian languages show correctly.
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
