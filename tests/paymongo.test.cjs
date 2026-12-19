require('./register-typescript.cjs');
const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

// Isolate payment/storage tests from the venue's real local booking file.
const originalCwd = process.cwd();
const directory = mkdtempSync(path.join(tmpdir(), 'martilas-payment-tests-'));
process.chdir(directory);
const originalFetch = global.fetch;
const { readDb, withDbTransaction } = require('../src/lib/store.ts');
const { startCheckout, syncPayment, applyCheckout } = require('../src/lib/payment-workflow.ts');
const { expireHolds, updateBooking } = require('../src/lib/booking-workflow.ts');
const { verifyPaymongoSignature, validCheckoutUrl, paymongoConfig } = require('../src/lib/paymongo.ts');
const { toPublicBooking } = require('../src/lib/public-booking.ts');
const { POST: webhook } = require('../src/app/api/payments/paymongo/webhook/route.ts');
const { NextRequest } = require('next/server');

let calls;
let providerState;
function session() {
  return { id: 'cs_test123', attributes: { reference_number: 'TEST-BOOKING', livemode: false, status: providerState,
    checkout_url: 'https://checkout.paymongo.com/cs_test123', payments: providerState === 'paid' ? [
      { id: 'pay_test123', attributes: { status: 'paid', currency: 'PHP', amount: 100000, livemode: false } },
    ] : [] } };
}
function fixture() {
  const booking = { reference: 'TEST-BOOKING', court: 'MARTA', dateLabel: '2099-01-02', timeLabel: '10:00 AM to 12:00 PM',
    playerName: 'Test player', phone: '09170000000', status: 'Awaiting Payment', paymentMethod: 'PayMongo', amountLabel: 'PHP 1,000',
    quotedAmount: 1000, createdAt: new Date().toISOString(), acceptedAt: new Date().toISOString(), paymentExpiresAt: new Date(Date.now() + 3600000).toISOString() };
  return { bookings: [booking, { ...booking, reference: 'COMPETITOR', status: 'Pending Approval' }], slots: [{ id: 'slot', dateLabel: booking.dateLabel, timeLabel: booking.timeLabel, court: 'MARTA', status: 'Held', reference: booking.reference }], blockedDays: {}, matches: [], settings: {} };
}
beforeEach(async () => {
  process.env.PAYMONGO_SECRET_KEY = 'sk_test_fixture';
  process.env.PAYMONGO_WEBHOOK_SECRET = 'test-webhook-secret';
  process.env.MARTILAS_APP_URL = 'https://venue.example';
  delete process.env.VERCEL;
  delete process.env.PAYMONGO_PAYMENT_METHODS;
  process.env.MARTILAS_DATABASE = "local";
  calls = []; providerState = 'active';
  await withDbTransaction((db) => Object.assign(db, fixture()));
  global.fetch = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/expire')) {
      if (providerState === 'processing') return new Response('{}', { status: 400 });
      providerState = 'expired';
    }
    return new Response(JSON.stringify({ data: session() }), { status: 200 });
  };
});
after(() => {
  global.fetch = originalFetch;
  process.chdir(originalCwd);
  assert.ok(path.resolve(directory).startsWith(path.resolve(tmpdir()) + path.sep + 'martilas-payment-tests-'));
  rmSync(directory, { recursive: true });
});

test('checkout uses the stored amount, approved methods, and one session for repeat clicks', async () => {
  const [first, second] = await Promise.all([startCheckout('TEST-BOOKING'), startCheckout('TEST-BOOKING')]);
  assert.equal(first, second);
  const creates = calls.filter((call) => call.url.endsWith('/v2/checkout_sessions'));
  assert.ok(creates.length >= 1);
  assert.equal(new Set(creates.map((call) => call.options.headers['Idempotency-Key'])).size, 1);
  const attrs = JSON.parse(creates[0].options.body).data.attributes;
  assert.equal(attrs.line_items[0].amount, 100000);
  assert.equal(attrs.line_items[0].currency, 'PHP');
  assert.deepEqual(attrs.payment_method_types, ['card', 'gcash', 'paymaya', 'qrph']);
  assert.equal(attrs.send_email_receipt, false);
  assert.equal((await readDb()).bookings[1].status, 'Pending Approval');
});

test('paid checkout automatically confirms and closes competitors, idempotently', async () => {
  await startCheckout('TEST-BOOKING');
  providerState = 'paid';
  await syncPayment('TEST-BOOKING');
  const first = (await readDb());
  await syncPayment('TEST-BOOKING');
  assert.deepEqual((await readDb()), first);
  assert.equal(first.bookings[0].status, 'Confirmed');
  assert.equal(first.bookings[1].status, 'Declined');
  assert.equal(first.slots[0].status, 'Booked');
});

test('an existing payment window stays payable after the new-booking cutoff', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2030-01-02T18:05:00+08:00') });
  await withDbTransaction((db) => {
    Object.assign(db, fixture());
    for (const booking of db.bookings) {
      booking.dateLabel = '2030-01-02';
      booking.timeLabel = '8:00 PM to 10:00 PM';
      booking.acceptedAt = '2030-01-02T17:30:00+08:00';
      booking.paymentExpiresAt = '2030-01-02T18:30:00+08:00';
    }
    db.slots[0].dateLabel = '2030-01-02';
    db.slots[0].timeLabel = '8:00 PM to 10:00 PM';
  });
  assert.match(await startCheckout('TEST-BOOKING'), /^https:\/\/checkout.paymongo.com\//);
  providerState = 'paid';
  await syncPayment('TEST-BOOKING');
  const booking = (await readDb()).bookings[0];
  assert.equal(booking.status, 'Confirmed');
  assert.equal(booking.paymentExpiresAt, '2030-01-02T18:30:00+08:00');
});

test('deadline closes the provider session before releasing the slot', async () => {
  await startCheckout('TEST-BOOKING');
  await withDbTransaction((db) => { db.bookings[0].paymentExpiresAt = new Date(Date.now() - 1000).toISOString(); });
  assert.equal((await readDb()).bookings[0].status, 'Awaiting Payment');
  await syncPayment('TEST-BOOKING');
  assert.equal((await readDb()).bookings[0].status, 'Expired');
  assert.equal((await readDb()).slots.length, 0);
  assert.ok(calls.some((call) => call.url.endsWith('/expire')));
  assert.equal(updateBooking((await readDb()), 'COMPETITOR', 'accept').ok, true);
});

test('processing payment keeps the slot held after the deadline, then confirms', async () => {
  await startCheckout('TEST-BOOKING');
  await withDbTransaction((db) => { db.bookings[0].paymentExpiresAt = new Date(Date.now() - 1000).toISOString(); });
  providerState = 'processing';
  await syncPayment('TEST-BOOKING');
  assert.equal((await readDb()).bookings[0].status, 'Awaiting Payment');
  assert.equal(updateBooking((await readDb()), 'COMPETITOR', 'accept').ok, false);
  providerState = 'paid';
  await syncPayment('TEST-BOOKING');
  assert.equal((await readDb()).bookings[0].status, 'Confirmed');
});

test('failed provider communication cannot release a payable session', async () => {
  await startCheckout('TEST-BOOKING');
  await withDbTransaction((db) => { db.bookings[0].paymentExpiresAt = new Date(Date.now() - 1000).toISOString(); });
  global.fetch = async () => { throw new Error('Network unavailable'); };
  await assert.rejects(syncPayment('TEST-BOOKING'));
  const db = (await readDb()); expireHolds(db);
  assert.equal(db.bookings[0].status, 'Awaiting Payment');
  assert.equal(db.slots[0].status, 'Held');
});

test('timeout during creation recovers using exactly the same idempotency key', async () => {
  const normalFetch = global.fetch;
  let key;
  global.fetch = async (_url, options) => { key = options.headers['Idempotency-Key']; throw new Error('Timeout'); };
  await assert.rejects(startCheckout('TEST-BOOKING'));
  assert.equal((await readDb()).bookings[0].checkout.key, key);
  global.fetch = normalFetch;
  await startCheckout('TEST-BOOKING');
  assert.equal(calls.find((call) => call.url.endsWith('/v2/checkout_sessions')).options.headers['Idempotency-Key'], key);
});

test('an uncertain session older than idempotency retention cannot be recreated', async () => {
  global.fetch = async () => { throw new Error('Timeout'); };
  await assert.rejects(startCheckout('TEST-BOOKING'));
  await withDbTransaction((db) => { db.bookings[0].checkout.createdAt = new Date(Date.now() - 24 * 3600000).toISOString(); });
  global.fetch = async () => { assert.fail('Must not recreate an uncertain checkout'); };
  await assert.rejects(syncPayment('TEST-BOOKING'), /venue assistance/);
});

test('wrong amount or currency is flagged for review without confirming', async () => {
  await startCheckout('TEST-BOOKING');
  providerState = 'paid';
  const wrong = session(); wrong.attributes.payments[0].attributes.amount = 1;
  await withDbTransaction((db) => applyCheckout(db, 'TEST-BOOKING', wrong));
  const db = (await readDb());
  assert.equal(db.bookings[0].status, 'Awaiting Payment');
  assert.ok(db.bookings[0].checkout.review);
  assert.equal(db.bookings[1].status, 'Pending Approval');
  assert.equal(toPublicBooking(db.bookings[0]).paymentReview, true);
  assert.equal(toPublicBooking(db.bookings[0]).checkout, undefined);
});

test('session reference and mode must match before applying payment', async () => {
  await startCheckout('TEST-BOOKING');
  const wrong = session(); wrong.attributes.reference_number = 'OTHER';
  const snapshot = await readDb();
  assert.throws(() => applyCheckout(snapshot, 'TEST-BOOKING', wrong), /does not match/);
  wrong.attributes.reference_number = 'TEST-BOOKING'; wrong.attributes.livemode = true;
  assert.throws(() => applyCheckout(snapshot, 'TEST-BOOKING', wrong), /does not match/);
});

test('expired, pending, and unpriced requests cannot start checkout', async () => {
  for (const status of ['Pending Approval', 'Expired', 'Confirmed', 'Cancelled']) {
    await withDbTransaction((db) => { db.bookings[0].status = status; });
    await assert.rejects(startCheckout('TEST-BOOKING'));
  }
  await withDbTransaction((db) => { db.bookings[0].status = 'Awaiting Payment'; delete db.bookings[0].quotedAmount; });
  await assert.rejects(startCheckout('TEST-BOOKING'), /valid payment amount/);
  assert.equal(calls.length, 0);
});

test('manual confirmation and cancellation cannot bypass an active PayMongo checkout', async () => {
  await startCheckout('TEST-BOOKING');
  assert.equal(updateBooking((await readDb()), 'TEST-BOOKING', 'confirm').ok, false);
  assert.equal(updateBooking((await readDb()), 'TEST-BOOKING', 'cancel').ok, false);
});

test('signature verification rejects tampering, old requests, and wrong mode', async () => {
  const now = Date.now(); const timestamp = Math.floor(now / 1000);
  const raw = '{"data":"fixture"}';
  const digest = createHmac('sha256', 'secret').update(`${timestamp}.${raw}`).digest('hex');
  const header = `t=${timestamp},te=${digest}`;
  assert.equal(verifyPaymongoSignature(raw, header, 'secret', false, now), true);
  assert.equal(verifyPaymongoSignature(raw + ' ', header, 'secret', false, now), false);
  assert.equal(verifyPaymongoSignature(raw, header, 'secret', true, now), false);
  assert.equal(verifyPaymongoSignature(raw, header, 'secret', false, now + 600000), false);
});

test('signed webhook retrieves payment from the provider and tolerates repeat delivery', async () => {
  await startCheckout('TEST-BOOKING'); providerState = 'paid';
  const body = JSON.stringify({ data: { id: 'evt_test', attributes: { type: 'checkout_session.payment.paid', livemode: false, data: session() } } });
  const timestamp = Math.floor(Date.now() / 1000);
  const digest = createHmac('sha256', process.env.PAYMONGO_WEBHOOK_SECRET).update(`${timestamp}.${body}`).digest('hex');
  const request = () => new NextRequest('https://venue.example/api/payments/paymongo/webhook', { method: 'POST', body, headers: { 'paymongo-signature': `t=${timestamp},te=${digest}` } });
  assert.equal((await webhook(request())).status, 200);
  assert.equal((await webhook(request())).status, 200);
  assert.equal((await readDb()).bookings[0].status, 'Confirmed');
  const invalid = new NextRequest('https://venue.example/api/payments/paymongo/webhook', { method: 'POST', body });
  assert.equal((await webhook(invalid)).status, 401);
});

test('checkout configuration refuses missing keys and ephemeral Vercel storage', async () => {
  assert.ok(paymongoConfig());
  process.env.VERCEL = '1'; assert.equal(paymongoConfig(), null);
  delete process.env.VERCEL; delete process.env.PAYMONGO_SECRET_KEY;
  assert.equal(paymongoConfig(), null);
  assert.equal(validCheckoutUrl('https://checkout.paymongo.com/cs_test'), true);
  assert.equal(validCheckoutUrl('https://checkout.paymongo.com.evil.example/'), false);
  assert.equal(validCheckoutUrl('javascript:alert(1)'), false);
});
