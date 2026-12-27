// Payments recorded against a tuition charge (see tuitionStore.js — that
// store only ever tracked what's owed, never what's been paid). Several
// payments can exist for the same student+term (partial/installment
// payments), each keeping its own exact-moment timestamp, so "Amount Paid"
// on the Students page can show both a running total and when each part of
// it came in. Backend-backed (see /BackEnd's tuition_payment table) for the
// same cross-device reason as every other store here.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/tuition-payments"));

export const paymentRecords = store.items;

export const addPaymentRecord = async (record) => {
  const created = await apiPost("/api/tuition-payments", record);
  await store.hydrate();
  return created;
};

export const deletePaymentRecord = async (id) => {
  await apiDelete(`/api/tuition-payments/${id}`);
  await store.hydrate();
};

export const subscribeToPaymentRecords = (callback) => store.subscribe(callback);
