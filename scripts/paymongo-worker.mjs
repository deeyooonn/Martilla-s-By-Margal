// Run beside a single-host server with persistent storage, under a process manager.
const origin = process.env.MARTILAS_APP_URL;
const secret = process.env.CRON_SECRET;
if (!origin || !secret) throw new Error('Set MARTILAS_APP_URL and CRON_SECRET before starting the payment worker.');
const endpoint = new URL('/api/payments/reconcile', origin);
if (endpoint.protocol !== 'https:' && endpoint.hostname !== 'localhost') throw new Error('Use HTTPS for the payment worker.');
let stopping = false;
process.on('SIGINT', () => { stopping = true; });
process.on('SIGTERM', () => { stopping = true; });
while (!stopping) {
  try {
    const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${secret}` }, signal: AbortSignal.timeout(55000) });
    if (!response.ok) console.error(`Payment reconciliation needs retry (HTTP ${response.status}).`);
  } catch { console.error('Payment reconciliation unavailable; retrying on the next interval.'); }
  if (!stopping) await new Promise((resolve) => setTimeout(resolve, 60000));
}
