import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysBetween, isRealDate } from '../src/utils/dates.js';
import { getNextAction } from '../src/utils/nextAction.js';

const today = '2026-12-11';
const typeOf = (application) => getNextAction(application, today)?.type ?? null;

test('deadlines: overdue, today, soon and far away', () => {
  assert.equal(typeOf({ status: 'saved', deadline: '2026-12-10' }), 'overdue');
  assert.equal(typeOf({ status: 'assessment', deadline: '2026-12-11' }), 'due-today');
  assert.equal(typeOf({ status: 'interview', deadline: '2026-12-14' }), 'due-soon');
  assert.equal(typeOf({ status: 'saved', deadline: '2026-12-15' }), null);
});

test('follow-up appears after exactly 7 quiet days, only for "applied"', () => {
  assert.equal(typeOf({ status: 'applied', lastActivity: '2026-12-05' }), null);
  assert.equal(typeOf({ status: 'applied', lastActivity: '2026-12-04' }), 'follow-up');
  assert.equal(typeOf({ status: 'interview', lastActivity: '2026-11-01' }), null);
});

test('an application already sent is not overdue, and closed ones need nothing', () => {
  assert.equal(typeOf({ status: 'applied', deadline: '2026-12-01', lastActivity: today }), null);
  assert.equal(typeOf({ status: 'offer', deadline: '2026-12-01' }), null);
  assert.equal(typeOf({ status: 'rejected', deadline: '2026-12-01' }), null);
});

test('date helpers handle month ends and reject impossible dates', () => {
  assert.equal(daysBetween('2026-12-31', '2027-01-01'), 1);
  assert.equal(isRealDate('2028-02-29'), true);
  assert.equal(isRealDate('2026-02-30'), false);
  assert.equal(isRealDate('11-12-2026'), false);
});
