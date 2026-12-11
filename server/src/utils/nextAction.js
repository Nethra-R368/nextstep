import { daysBetween } from './dates.js';

export const DUE_SOON_DAYS = 3;
export const FOLLOW_UP_DAYS = 7;

const CLOSED = ['offer', 'rejected'];

// Decides what, if anything, the user should do about one application today.
// Returns null when nothing is needed. A lower priority number is more urgent.
export function getNextAction(application, today) {
  const { status, deadline, lastActivity } = application;
  if (CLOSED.includes(status)) return null;

  // Once the form is sent, only an assessment or interview still has a deadline to meet.
  if (deadline && status !== 'applied') {
    const daysLeft = daysBetween(today, deadline);
    if (daysLeft < 0) return { type: 'overdue', priority: 1, days: -daysLeft };
    if (daysLeft === 0) return { type: 'due-today', priority: 2, days: 0 };
    if (daysLeft <= DUE_SOON_DAYS) return { type: 'due-soon', priority: 3, days: daysLeft };
  }

  if (status === 'applied' && lastActivity) {
    const quietDays = daysBetween(lastActivity, today);
    if (quietDays >= FOLLOW_UP_DAYS) return { type: 'follow-up', priority: 4, days: quietDays };
  }

  return null;
}
