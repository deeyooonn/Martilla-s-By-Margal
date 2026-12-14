require('./register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { updateBooking, expireHolds, awaitingApproval } = require('../src/lib/booking-workflow.ts');
const { toPublicBooking } = require('../src/lib/public-booking.ts');
const acceptedAt = new Date('2030-01-01T08:00:00+08:00');
function request(reference, court = 'MARTA') {
  return { reference, court, dateLabel: '2030-01-02', timeLabel: '10:00 AM to 12:00 PM',
    playerName: 'Test player', phone: '09170000000', status: 'Pending Approval',
    paymentMethod: 'GCash', amountLabel: 'Rates TBD', createdAt: acceptedAt.toISOString() };
}
function fixture() {
  return { bookings: [request('first'), request('second'), request('other-court', 'NILA')],
    slots: [], blockedDays: {}, matches: [], settings: { gcashQr: 'data:image/png;base64,dGVzdA==', gcashNumber: '[GCash placeholder]' } };
}

test('acceptance starts a one-hour hold and preserves competing requests', () => {
  const db = fixture();
  assert.equal(updateBooking(db, 'first', 'accept', acceptedAt).ok, true);
  assert.equal(Date.parse(db.bookings[0].paymentExpiresAt) - acceptedAt.getTime(), 3600000);
  assert.equal(db.bookings[1].status, 'Pending Approval');
  assert.equal(db.slots[0].status, 'Held');
  assert.equal(updateBooking(db, 'second', 'accept', acceptedAt).ok, false);
  assert.equal(updateBooking(db, 'other-court', 'accept', acceptedAt).ok, true);
});

test('repeated acceptance cannot restart the deadline', () => {
  const db = fixture();
  updateBooking(db, 'first', 'accept', acceptedAt);
  const deadline = db.bookings[0].paymentExpiresAt;
  updateBooking(db, 'first', 'accept', new Date(acceptedAt.getTime() + 600000));
  assert.equal(db.bookings[0].paymentExpiresAt, deadline);
});

test('verified payment closes only overlapping queued requests', () => {
  const db = fixture();
  updateBooking(db, 'first', 'accept', acceptedAt);
  assert.equal(updateBooking(db, 'first', 'confirm', acceptedAt).ok, true);
  assert.equal(db.bookings[0].status, 'Confirmed');
  assert.equal(db.bookings[1].status, 'Declined');
  assert.equal(awaitingApproval(db.bookings[1]), false);
  assert.equal(db.bookings[2].status, 'Pending Approval');
  assert.equal(db.slots[0].status, 'Booked');
});

test('expiry releases the court and allows the next request a fresh hour', () => {
  const db = fixture();
  updateBooking(db, 'first', 'accept', acceptedAt);
  const deadline = new Date(db.bookings[0].paymentExpiresAt);
  expireHolds(db, new Date(deadline.getTime() - 1));
  assert.equal(db.bookings[0].status, 'Awaiting Payment');
  expireHolds(db, deadline);
  assert.equal(db.bookings[0].status, 'Expired');
  assert.match(db.bookings[0].statusReason, /deadline/);
  assert.equal(db.slots.length, 0);
  assert.equal(updateBooking(db, 'first', 'confirm', deadline).ok, false);
  assert.equal(updateBooking(db, 'second', 'accept', deadline).ok, true);
  assert.equal(Date.parse(db.bookings[1].paymentExpiresAt) - deadline.getTime(), 3600000);
});

test('both-court holds release both courts and close competitors on either court', () => {
  const db = fixture();
  db.bookings[0].court = 'BOTH';
  updateBooking(db, 'first', 'accept', acceptedAt);
  assert.equal(db.slots.length, 2);
  assert.equal(updateBooking(db, 'other-court', 'accept', acceptedAt).ok, false);
  updateBooking(db, 'first', 'confirm', acceptedAt);
  assert.equal(db.bookings[1].status, 'Declined');
  assert.equal(db.bookings[2].status, 'Declined');
});

test('pending and expired requests cannot be confirmed directly', () => {
  const db = fixture();
  assert.equal(updateBooking(db, 'first', 'confirm', acceptedAt).ok, false);
  assert.equal(db.slots.length, 0);
});

test('payment deadline never extends into the booked session', () => {
  const db = fixture();
  updateBooking(db, 'first', 'accept', new Date('2030-01-02T09:30:00+08:00'));
  assert.equal(db.bookings[0].paymentExpiresAt, new Date('2030-01-02T10:00:00+08:00').toISOString());
});

test('invalid time blocks cannot create a hold', () => {
  const db = fixture();
  db.bookings[0].timeLabel = 'invalid';
  assert.equal(updateBooking(db, 'first', 'accept', acceptedAt).ok, false);
  assert.equal(db.slots.length, 0);
});

test('public booking hides legacy QR details and internal payment state', () => {
  const db = fixture();
  assert.equal(toPublicBooking(db.bookings[0], db.settings).paymentQr, undefined);
  updateBooking(db, 'first', 'accept', acceptedAt);
  const publicBooking = toPublicBooking(db.bookings[0], db.settings);
  assert.equal(publicBooking.paymentQr, undefined);
  assert.equal(publicBooking.paymentAccount, undefined);
  assert.equal(publicBooking.checkout, undefined);
  assert.equal(publicBooking.phone, undefined);
  expireHolds(db, new Date(db.bookings[0].paymentExpiresAt));
  assert.equal(toPublicBooking(db.bookings[0], db.settings).paymentQr, undefined);
});

test('cancellation frees a hold without closing the waiting request', () => {
  const db = fixture();
  updateBooking(db, 'first', 'accept', acceptedAt);
  updateBooking(db, 'first', 'cancel', acceptedAt);
  assert.equal(db.slots.length, 0);
  assert.equal(updateBooking(db, 'second', 'accept', acceptedAt).ok, true);
});
