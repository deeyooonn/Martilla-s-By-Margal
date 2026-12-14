// One-time setup using the existing Firebase CLI login. Never prints credentials.
const fs = require('node:fs');
const path = require('node:path');
const cli = path.join(process.env.APPDATA, 'npm/node_modules/firebase-tools/lib');
const auth = require(path.join(cli, 'auth.js'));
const api = require(path.join(cli, 'api.js'));
const project = 'martilas-by-margal';
const number = '671888921980';
const account = `martilas-vercel@${project}.iam.gserviceaccount.com`;
const pool = `projects/${number}/locations/global/workloadIdentityPools/vercel`;
const subject = 'owner:dey8:project:martillas:environment:production';

(async () => {
  const login = auth.getGlobalDefaultAccount();
  if (!login) throw new Error('Sign in to the Firebase CLI first.');
  const token = await auth.getAccessToken(login.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform']);
  const request = async (url, method = 'GET', body, allowed = []) => {
    const response = await fetch(url, { method, headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok && !allowed.includes(response.status)) throw new Error(`Google API ${response.status}: ${data.error?.message || 'request failed'}`);
    return data;
  };
  const operation = await request(`https://serviceusage.googleapis.com/v1/projects/${number}/services:batchEnable`, 'POST', { serviceIds: ['iam.googleapis.com', 'iamcredentials.googleapis.com', 'sts.googleapis.com', 'firestore.googleapis.com'] });
  if (operation.name) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const status = await request(`https://serviceusage.googleapis.com/v1/${operation.name}`);
      if (status.error) throw new Error(status.error.message);
      if (status.done) break;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  await request(`https://iam.googleapis.com/v1/projects/${project}/serviceAccounts`, 'POST', { accountId: 'martilas-vercel', serviceAccount: { displayName: 'Martilas Vercel Firestore server' } }, [409]);
  await request(`https://iam.googleapis.com/v1/projects/${number}/locations/global/workloadIdentityPools?workloadIdentityPoolId=vercel`, 'POST', { displayName: 'Martilas Vercel' }, [409]);
  await request(`https://iam.googleapis.com/v1/${pool}/providers?workloadIdentityPoolProviderId=martilas`, 'POST', {
    displayName: 'Martilas production', attributeMapping: { 'google.subject': 'assertion.sub' },
    attributeCondition: `assertion.sub == '${subject}'`,
    oidc: { issuerUri: 'https://oidc.vercel.com/dey8', allowedAudiences: ['https://vercel.com/dey8'] },
  }, [409]);
  const policy = await request(`https://cloudresourcemanager.googleapis.com/v1/projects/${project}:getIamPolicy`, 'POST', {});
  policy.bindings ??= [];
  let binding = policy.bindings.find((item) => item.role === 'roles/datastore.user' && !item.condition);
  if (!binding) { binding = { role: 'roles/datastore.user', members: [] }; policy.bindings.push(binding); }
  if (!binding.members.includes(`serviceAccount:${account}`)) binding.members.push(`serviceAccount:${account}`);
  await request(`https://cloudresourcemanager.googleapis.com/v1/projects/${project}:setIamPolicy`, 'POST', { policy });
  await request(`https://iam.googleapis.com/v1/projects/${project}/serviceAccounts/${account}:setIamPolicy`, 'POST', { policy: { bindings: [{ role: 'roles/iam.workloadIdentityUser', members: [`principal://iam.googleapis.com/${pool}/subject/${subject}`] }] } });
  // Local development uses the user's existing CLI login; Vercel uses OIDC.
  fs.mkdirSync('.firebase', { recursive: true });
  fs.writeFileSync('.firebase/local-adc.json', JSON.stringify({ type: 'authorized_user', client_id: api.clientId(), client_secret: api.clientSecret(), refresh_token: login.tokens.refresh_token }));
  const envFile = '.env.local';
  let env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
  const values = { MARTILAS_DATABASE: 'firestore', FIREBASE_PROJECT_ID: project, MARTILAS_FIRESTORE_NAMESPACE: 'martilas-dev', GOOGLE_APPLICATION_CREDENTIALS: '.firebase/local-adc.json' };
  for (const [key, value] of Object.entries(values)) {
    const line = `${key}=${value}`;
    const pattern = new RegExp(`^${key}=.*$`, 'm');
    env = pattern.test(env) ? env.replace(pattern, line) : env.trimEnd() + '\n' + line + '\n';
  }
  fs.writeFileSync(envFile, env);
  console.log('Firebase identity configured. Production uses Vercel OIDC; local development uses an ignored ADC file.');
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
