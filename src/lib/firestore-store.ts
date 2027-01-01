import { publishedRateSchedule } from "@/config/venue";
import type { Transaction, DocumentSnapshot } from "@google-cloud/firestore";
import { getFirestore, venueDocument } from "@/lib/firestore";
import type { DatabaseState } from "@/lib/store";
import { expireHolds } from "@/lib/booking-workflow";

const groups = ["bookings", "slots", "matches"] as const;
const clean = <T>(value: T): T => JSON.parse(JSON.stringify(value));
type StoredSnapshot = { state: DatabaseState; revision: number };

async function load(transaction: Transaction, empty: () => DatabaseState): Promise<StoredSnapshot> {
  const root = venueDocument();
  const metadata = await transaction.get(root);
  const settings = await transaction.get(root.collection("config").doc("venue"));
  const snapshots = await Promise.all(groups.map((name) => transaction.get(root.collection(name))));
  const state = empty();
  if (settings.exists) state.settings = { ...state.settings, ...settings.data() } as DatabaseState["settings"];
  state.blockedDays = metadata.data()?.blockedDays || {};
  state.bookings = snapshots[0].docs.map((doc) => doc.data()) as DatabaseState["bookings"];
  state.slots = snapshots[1].docs.map((doc) => doc.data()) as DatabaseState["slots"];
  state.matches = snapshots[2].docs.map((doc) => doc.data()) as DatabaseState["matches"];
  state.settings.rateSchedule = publishedRateSchedule(state.settings.rateSchedule);
  return { state, revision: metadata.data()?.revision || 0 };
}

export async function readFirestore(empty: () => DatabaseState) {
  const { state } = await getFirestore().runTransaction((transaction) => load(transaction, empty), { readOnly: true });
  state.settings.rateSchedule = publishedRateSchedule(state.settings.rateSchedule);
  expireHolds(state);
  return state;
}

export async function changeFirestore<T>(empty: () => DatabaseState, change: (state: DatabaseState) => T) {
  return getFirestore().runTransaction(async (transaction) => {
    const { state, revision } = await load(transaction, empty);
    const before = clean(state);
    state.settings.rateSchedule = publishedRateSchedule(state.settings.rateSchedule);
  expireHolds(state);
    // Callbacks must be synchronous and side-effect free: Firestore may retry.
    const result = change(state);
    if (result instanceof Promise) throw new Error("Database callbacks must not perform asynchronous work.");
    const root = venueDocument();
    for (const group of groups) {
      const key = (record: { id?: string; reference?: string }) => group === "bookings" ? record.reference! : record.id!;
      const old = new Map(before[group].map((record) => [key(record), record]));
      for (const record of state[group]) {
        const id = key(record);
        if (!id || id.includes("/")) throw new Error("Invalid database record ID.");
        if (JSON.stringify(old.get(id)) !== JSON.stringify(record)) transaction.set(root.collection(group).doc(id), clean(record));
        old.delete(id);
      }
      for (const id of old.keys()) transaction.delete(root.collection(group).doc(id));
    }
    if (JSON.stringify(before.settings) !== JSON.stringify(state.settings) || revision === 0) transaction.set(root.collection("config").doc("venue"), clean(state.settings));
    // Every writer reads/writes this document, so concurrent inserts cannot
    // slip past availability checks even when a queried collection was empty.
    transaction.set(root, { revision: revision + 1, blockedDays: clean(state.blockedDays), updatedAt: new Date().toISOString() });
    return result;
  });
}

export async function readFirestoreSettings(empty: () => DatabaseState) {
  const snapshot: DocumentSnapshot = await venueDocument().collection("config").doc("venue").get();
  const settings = { ...empty().settings, ...snapshot.data() } as DatabaseState["settings"];
  settings.rateSchedule = publishedRateSchedule(settings.rateSchedule);
  return settings;
}
