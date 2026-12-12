// Payments recorded against a tuition charge (see tuitionStore.js — that
// store only ever tracked what's owed, never what's been paid). Several
// payments can exist for the same student+term (partial/installment
// payments), each keeping its own exact-moment timestamp, so "Amount Paid"
// on the Students page can show both a running total and when each part of
// it came in. localStorage-backed for the same cross-tab reason as every
// other store here.
const STORAGE_KEY = "hibs_tuition_payments";

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

export const paymentRecords = load();

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(paymentRecords));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

export const nextPaymentId = () => `payment-${Date.now()}`;

export const addPaymentRecord = (record) => {
  paymentRecords.unshift(record);
  persist();
};

export const deletePaymentRecord = (id) => {
  const idx = paymentRecords.findIndex((p) => p.id === id);
  if (idx !== -1) paymentRecords.splice(idx, 1);
  persist();
};

export const subscribeToPaymentRecords = (callback) => {
  const handler = (e) => {
    if (e.key !== STORAGE_KEY) return;
    const next = load();
    paymentRecords.length = 0;
    paymentRecords.push(...next);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
