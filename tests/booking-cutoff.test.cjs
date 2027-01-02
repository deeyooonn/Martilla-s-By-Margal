require('./register-typescript.cjs');
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const originalCwd = process.cwd();
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'martilas-cutoff-'));
process.chdir(directory);
process.env.MARTILAS_DATABASE = 'local';
delete process.env.VERCEL;
const { createBookingRecord, readDb } = require('../src/lib/store.ts');
after(() => { process.chdir(originalCwd); fs.rmSync(directory, { recursive: true, force: true }); });

test('server rejects new requests at the cutoff without changing bookings', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2030-01-02T19:00:00+08:00') });
  const input = { court: 'MARTA', dateLabel: '2030-01-02', timeLabel: '8:00 PM to 9:00 PM', playerName: 'Test', phone: '09170000000', paymentMethod: 'Pay at venue' };
  const result = await createBookingRecord(input);
  assert.equal(result.ok, false);
  assert.match(result.error, /1 hour/);
  assert.equal((await readDb()).bookings.length, 0);
  const later = await createBookingRecord({ ...input, timeLabel: '10:00 PM to 11:00 PM' });
  assert.equal(later.ok, true);
});
