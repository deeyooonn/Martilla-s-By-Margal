import { Firestore } from "@google-cloud/firestore";
import { ExternalAccountClient } from "google-auth-library";
import { getVercelOidcToken } from "@vercel/oidc";

let client: Firestore | undefined;

export function usesFirestore() {
  return process.env.MARTILAS_DATABASE === "firestore";
}

export function getFirestore() {
  if (client) return client;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("Set FIREBASE_PROJECT_ID for database access.");
  let authClient;
  if (process.env.VERCEL) {
    const number = process.env.GCP_PROJECT_NUMBER;
    const account = process.env.GCP_SERVICE_ACCOUNT_EMAIL;
    const pool = process.env.GCP_WORKLOAD_IDENTITY_POOL_ID;
    const provider = process.env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID;
    if (!number || !account || !pool || !provider) throw new Error("Firebase server identity is not configured.");
    authClient = ExternalAccountClient.fromJSON({
      type: "external_account",
      audience: `//iam.googleapis.com/projects/${number}/locations/global/workloadIdentityPools/${pool}/providers/${provider}`,
      subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
      token_url: "https://sts.googleapis.com/v1/token",
      service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${account}:generateAccessToken`,
      subject_token_supplier: { getSubjectToken: () => getVercelOidcToken() },
      scopes: ["https://www.googleapis.com/auth/datastore"],
    });
    if (!authClient) throw new Error("Unable to configure Firebase server identity.");
  }
  client = new Firestore({ projectId, databaseId: process.env.FIRESTORE_DATABASE_ID || "(default)", preferRest: true, ignoreUndefinedProperties: true, ...(authClient ? { authClient } : {}) });
  return client;
}

export function venueDocument() {
  const id = process.env.MARTILAS_FIRESTORE_NAMESPACE || "martilas";
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error("Invalid database namespace.");
  return getFirestore().collection("venues").doc(id);
}
