require('./register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const workflow = require('../src/lib/booking-workflow.ts');
const now = new Date('2030-01-02T11:00:00+08:00');
const input = { court: 'BOTH', dateLabel: '2030-01-02', timeLabel: '10:00 AM to 12:00 PM', enabled: true };
const fixture = () => ({ bookings: [], slots: [], blockedDays: {} });

test('admin can assign current open play to both courts and remove it', () => {
  const db = fixture();
  assert.equal(workflow.setOpenPlay(db, input, now).ok, true);
  assert.deepEqual(db.slots.map(s => s.status), ['Open play', 'Open play']);
  assert.equal(workflow.setOpenPlay(db, { ...input, enabled: false }, now).ok, true);
  assert.equal(db.slots.length, 0);
});

test('open play cannot overwrite bookings or holds, including partial both-court conflicts', () => {
  for (const status of ['Booked', 'Held', 'Unavailable']) {
    const db = fixture();
    db.slots.push({ ...input, court: 'NILA', status });
    const before = JSON.stringify(db);
    assert.equal(workflow.setOpenPlay(db, input, now).ok, false);
    assert.equal(JSON.stringify(db), before);
  }
});

test('closed dates, ended slots and invalid assignments are rejected', () => {
  for (const patch of [{ dateLabel: '2030-01-01' }, { court: 'INVALID' }, { timeLabel: 'invalid' }, { enabled: 'yes' }]) {
    assert.equal(workflow.setOpenPlay(fixture(), { ...input, ...patch }, now).ok, false);
  }
  const db = fixture();
  db.blockedDays[input.dateLabel] = true;
  assert.equal(workflow.setOpenPlay(db, input, now).ok, false);
});

test('open play prevents accepting a private booking request', () => {
  const db = fixture();
  const future = { ...input, timeLabel: '2:00 PM to 4:00 PM' };
  assert.equal(workflow.setOpenPlay(db, future, now).ok, true);
  db.bookings.push({ ...future, court: 'MARTA', reference: 'test', status: 'Pending Approval' });
  assert.equal(workflow.updateBooking(db, 'test', 'accept', now).ok, false);
});
