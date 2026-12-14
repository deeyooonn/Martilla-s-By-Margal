# PayMongo booking workflow

## Flow

Requests remain queued until admin acceptance starts a 60-minute hold, capped at session start. The booking page then shows **Pay with PayMongo**. Customers choose their method on PayMongo's hosted checkout. A verified successful payment confirms the booking and closes overlapping queued requests. Closed requests remain in history.

At the deadline, the app expires the provider checkout before releasing the slot. If payment is processing or PayMongo is unavailable, the court stays held until reconciliation resolves it. Returning from checkout alone never confirms a booking.

Notifications appear in booking pages and Find my booking only. No SMS/email is sent; PayMongo email receipts are disabled by this integration. Uploaded static QR images are no longer shown to customers.

Checkout charges the stored **full session quote** in PHP, not an inferred deposit percentage. Set real rates before taking requests. Requests without valid quotes cannot be paid; update rates and create a new request. This integration does not pass fees on to customers.

## Preview

`/booking/preview` shows the interface without creating a reservation or charge. Checkout is disabled with an explanation until configured.

## Test-mode setup

1. Create the venue's PayMongo account. Set its test secret API key in `PAYMONGO_SECRET_KEY` using `.env.local` or the host's secret environment settings. Never use `NEXT_PUBLIC_` variables for secrets.
2. Set `MARTILAS_APP_URL` to the canonical app origin. For local webhook testing use an HTTPS tunnel and browse through that same origin.
3. Register `https://YOUR-ORIGIN/api/payments/paymongo/webhook` for `checkout_session.payment.paid`. Store its endpoint signing secret in `PAYMONGO_WEBHOOK_SECRET`. Test/live modes must match the API key.
4. Set `PAYMONGO_PAYMENT_METHODS` to only methods enabled on the account. Supported values: `card,gcash,paymaya,qrph`.
5. Set a random `CRON_SECRET`. Run `npm run payments:worker` alongside the server under a process manager, or schedule an authenticated GET to `/api/payments/reconcile` every minute with a Bearer authorization header containing that secret. Keep this running even when no booking pages are open.
6. Test cards, wallet cancellations/retries, webhook delivery and expiry in the actual PayMongo sandbox before switching to live keys.

The worker processes up to ten overdue checkouts per invocation. Monitor errors and scale scheduling for larger queues. Provider processing can extend an effective hold beyond one hour. Reconciliation runs at one-minute intervals, not at a millisecond deadline. Holds without a checkout expire on the next database access.

## Hosting limitation

Storage uses `data/martilas-db.json` with a single-host transaction lock. Checkout is deliberately disabled whenever `VERCEL` is set, including test checkout, because serverless function filesystems are not shared or durable. The UI preview works there. Do not remove the guard to enable payments: first migrate booking state and transactions to a durable shared database, connect the scheduler, and test concurrency/webhooks on that host. A persistent single-host deployment can use this integration with the worker.

No live account, keys, webhook registration, database migration or live charge was created by this change. Refunds and review exceptions require venue handling in PayMongo. Admin's **Check payment** retrieves provider status and cannot manually confirm a PayMongo payment. Paid cancellations require resolving the payment/refund before changing the reservation.

## Reliability

- The checkout request and idempotency key are persisted before contacting PayMongo. Repeated clicks reuse one session.
- Uncertain creation is recoverable with the same key for up to 23 hours. After that, reconcile in the dashboard instead of risking another session after key retention expires.
- Webhooks verify the raw body, signature timestamp and environment. The handler retrieves the session with its secret key and verifies session ID, booking reference, currency, mode and exact amount.
- Provider failures keep payable sessions held for retry. Definitively rejected creation is marked for admin attention and does not block the court beyond expiry.
- Payment mismatches and slot conflicts require review instead of assigning a court twice. Do not take another payment for a booking under review.

## Validation

`npm test` uses isolated temporary storage and mocked provider responses; it never calls PayMongo. `npm run typecheck` and `npm run build` validate the app. Tests use Node 22.15+; Node 24 was used locally. Actual sandbox credentials are still needed for an end-to-end provider test.

References: [Hosted Checkout](https://docs.paymongo.com/docs/payment-channels-hosted-checkout), [Expiry](https://docs.paymongo.com/docs/payment-channels-key-concepts), [Idempotency](https://docs.paymongo.com/reference/idempotent-requests), [Webhook events](https://docs.paymongo.com/docs/developer-tools-webhooks-events).
