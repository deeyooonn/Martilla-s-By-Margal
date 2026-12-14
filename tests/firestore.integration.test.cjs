require('./register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

test('Firestore persists bookings and serializes competing claims across transactions', { skip: process.env.FIRESTORE_INTEGRATION !== '1', timeout: 120000 }, async () => {
  process.env.MARTILAS_DATABASE = 'firestore';
  process.env.MARTILAS_FIRESTORE_NAMESPACE = `integration_${randomUUID().replaceAll('-', '')}`;
  const { getFirestore, venueDocument } = require('../src/lib/firestore.ts');
  const { readDb, withDbTransaction, createBookingRecord, readSettings } = require('../src/lib/store.ts');
  const { updateBooking } = require('../src/lib/booking-workflow.ts');
  const root = venueDocument();
  assert.match(root.path, /^venues\/integration_[a-f0-9]{32}$/);
  try {
    assert.equal((await readDb()).bookings.length, 0, 'new databases contain no demo bookings');
    await withDbTransaction((db) => { db.settings.address = 'Integration fixture'; });
    assert.equal((await readSettings()).address, 'Integration fixture');
    const input = { court: 'MARTA', dateLabel: '2099-01-02', timeLabel: '10:00 AM to 12:00 PM', playerName: 'Integration test', phone: '09170000000', paymentMethod: 'PayMongo' };
    const attempts = await Promise.all([createBookingRecord(input), createBookingRecord(input)]);
    assert.ok(attempts.every((result) => result.ok));
    assert.equal((await readDb()).bookings.length, 2, 'concurrent requests are both retained');
    const accepted = await Promise.all(attempts.map((result) => withDbTransaction((db) => updateBooking(db, result.booking.reference, 'accept'))));
    assert.equal(accepted.filter((result) => result.ok).length, 1, 'only one competing acceptance succeeds');
    let db = await readDb();
    assert.equal(db.slots.filter((slot) => slot.status === 'Held').length, 1);
    const winner = db.bookings.find((booking) => booking.status === 'Awaiting Payment');
    const waiting = db.bookings.find((booking) => booking.status === 'Pending Approval');
    assert.ok(winner && waiting);
    await assert.rejects(withDbTransaction((state) => { state.bookings = []; throw new Error('rollback fixture'); }), /rollback fixture/);
    assert.equal((await readDb()).bookings.length, 2, 'failed transaction rolls back');
    await withDbTransaction((state) => { state.bookings.find((booking) => booking.reference === winner.reference).paymentExpiresAt = new Date(Date.now() - 1000).toISOString(); });
    assert.equal((await withDbTransaction((state) => updateBooking(state, waiting.reference, 'accept'))).ok, true);
    db = await readDb();
    assert.equal(db.bookings.find((booking) => booking.reference === winner.reference).status, 'Expired');
    assert.equal(db.slots[0].reference, waiting.reference);
    const walkins = await Promise.all([0, 1].map(() => createBookingRecord({ ...input, court: 'NILA', status: 'Confirmed', prefix: 'WLK' })));
    assert.equal(walkins.filter((result) => result.ok).length, 1, 'concurrent walk-ins cannot double book');
    const all = await readDb();
    assert.equal(new Set(all.bookings.map((booking) => booking.queueOrder)).size, all.bookings.length, 'queue order remains unique');
  } finally {
    // Delete only this randomly named integration namespace, never venue data.
    assert.match(root.path, /^venues\/integration_[a-f0-9]{32}$/);
    await getFirestore().recursiveDelete(root);
    await getFirestore().terminate();
  }
});
