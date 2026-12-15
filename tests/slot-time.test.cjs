require('./register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { courtSlotStatus } = require('../src/lib/slot-availability.ts');
const { getBlockPhase } = require('../src/lib/venue-time.ts');

const day = '2026-12-15';
const time = '10:00 AM to 12:00 PM';
const slots = (status) => ['MARTA', 'NILA'].map((court) => ({ id: court, court, dateLabel: day, timeLabel: time, status }));

test('the current Manila block shows Ongoing even without a confirmed booking', () => {
  const phase = getBlockPhase(day, time, new Date('2026-12-15T11:00:00+08:00'));
  for (const status of ['Available', 'Held', 'Booked']) {
    for (const court of ['MARTA', 'NILA', 'BOTH']) {
      assert.equal(courtSlotStatus(slots(status), court, time, phase, false), 'Ongoing');
    }
  }
});

test('blocked days stay unavailable during a current block', () => {
  assert.equal(courtSlotStatus(slots('Booked'), 'MARTA', time, 'current', true), 'Unavailable');
});

test('time blocks transition at exact Manila start/end boundaries', () => {
  for (const [instant, expected] of [
    ['2026-12-15T09:59:59+08:00', 'Available'],
    ['2026-12-15T10:00:00+08:00', 'Ongoing'],
    ['2026-12-15T11:59:59+08:00', 'Ongoing'],
    ['2026-12-15T12:00:00+08:00', 'Unavailable'],
  ]) {
    assert.equal(courtSlotStatus(slots('Available'), 'MARTA', time, getBlockPhase(day, time, new Date(instant)), false), expected);
  }
  assert.equal(getBlockPhase(day, '12:00 PM to 2:00 PM', new Date('2026-12-15T12:00:00+08:00')), 'current');
  assert.equal(getBlockPhase(day, time, new Date('2026-12-14T11:00:00+08:00')), 'future');
  assert.equal(getBlockPhase(day, '10:00 PM to 12:00 AM', new Date('2026-12-16T00:00:00+08:00')), 'past');
});
