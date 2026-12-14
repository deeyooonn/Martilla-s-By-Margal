# Firebase connection

Project: `martilas-by-margal`. Firestore database: `(default)` in `asia-southeast1` (Singapore), Standard edition, deletion protection enabled.

## Access

All reads/writes go through Next.js server routes. Firestore rules deny direct client access. No Firebase client SDK or public write rules are needed.

Keep `@google-cloud/firestore` and `google-auth-library` in Next.js `serverExternalPackages`. Google's REST serializer checks the `Long` constructor name; bundling/minifying it breaks integer writes even when ordinary reads and unbundled integration tests pass. Verify booking creation against a production build after changing this configuration.

Production authenticates through Vercel OIDC and Google Workload Identity Federation. Only the subject `owner:dey8:project:martillas:environment:production` can impersonate `martilas-vercel@martilas-by-margal.iam.gserviceaccount.com`, which has `roles/datastore.user`. No service-account private key is stored in Vercel. Preview deployments have no access to the production identity.

Local development uses Application Default Credentials in the ignored `.firebase/local-adc.json` file, created from the existing Firebase CLI login by `scripts/setup-firebase-identity.cjs`. Never commit that file or `.env.local`. The setup script requires the Firebase CLI installation and project administrator access; normal development does not require rerunning identity setup.

## Storage

Production records are under `venues/martilas`; local development uses `venues/martilas-dev`. Each has `bookings`, `slots`, `matches`, and `config/venue`. The parent document stores blocked dates and a transaction revision. Bookings are individual documents, avoiding the single-document size limit for all booking history.

Mutations run in Firestore transactions. Every writer reads and updates the parent revision so simultaneous inserts cannot bypass availability checks. Only changed records are written. Transaction callbacks must be synchronous and free of external side effects; provider API calls happen outside them. Fresh databases start empty, with typed venue placeholders. Original local demo bookings were not copied to production.

The current compatibility repository reads a consistent snapshot for booking mutations and most booking queries. Settings/contact reads fetch only the settings document. For a large booking history, add scoped queries/archive retention before increasing traffic; the current repository prioritizes atomic migration of the existing workflow.

## Configuration

Set `MARTILAS_DATABASE=firestore`, `FIREBASE_PROJECT_ID`, and `MARTILAS_FIRESTORE_NAMESPACE`. Vercel also needs the four `GCP_*` identity variables in `.env.example`; it does not need `GOOGLE_APPLICATION_CREDENTIALS`. Unconfigured Vercel deployments fail closed rather than writing to a temporary filesystem. Local tests explicitly use the local-file backend.

Deploy rules with `firebase deploy --only firestore --project martilas-by-margal`.

Run unit tests with `npm test`. Run the real database integration test in PowerShell:

```powershell
$env:FIRESTORE_INTEGRATION='1'
node --env-file=.env.local --test tests/firestore.integration.test.cjs
Remove-Item Env:FIRESTORE_INTEGRATION
```

The integration test uses a unique `venues/integration_*` namespace and deletes only that namespace afterward. It checks persistence, concurrent acceptance, concurrent walk-ins, rollback, expiry, and queue ordering.

Connecting Firestore does not configure PayMongo credentials or the one-minute payment reconciliation scheduler. Those remain separate requirements before enabling real payments.
