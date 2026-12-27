// School-wide settings (class rankings, fee arrears policy). Previously
// two separate hardcoded, disconnected copies — one read by
// AdminPortal/Settings.jsx, a different one read by ParentPortal/Grades.jsx
// — so even a working save here could never have reached the Parent
// Portal. Backed by the real API (see /BackEnd) so there's exactly one
// source of truth, visible on every device.
import { apiGet, apiPut } from "../apiClient.js";

export const schoolSettings = {
  classRankingsEnabled: false,
  arrearsPolicyEnabled: true,
  arrearsMessage: "",
};

const listeners = new Set();
const notify = () => listeners.forEach((cb) => cb());

export const hydrateSettings = async () => {
  try {
    const data = await apiGet("/api/settings");
    Object.assign(schoolSettings, data);
  } catch {
    // Offline/backend hiccup — keep showing whatever was already loaded.
  } finally {
    notify();
  }
};

let pollHandle = null;
export const subscribeToSettings = (callback) => {
  listeners.add(callback);
  if (!pollHandle) pollHandle = setInterval(hydrateSettings, 20000);
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && pollHandle) {
      clearInterval(pollHandle);
      pollHandle = null;
    }
  };
};

export const updateSettings = async (patch) => {
  const data = await apiPut("/api/settings", { ...schoolSettings, ...patch });
  Object.assign(schoolSettings, data);
  notify();
  return data;
};

hydrateSettings();
