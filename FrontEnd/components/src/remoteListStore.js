// Shared plumbing for every store that used to be a localStorage-backed
// array and is now backed by the real API (applicationsStore.js,
// contactMessages.js, tourVisitsStore.js, announcementsStore.js,
// carouselSlides.js, whyHibsPhotos.js). Keeps the exact same shape every
// caller already relies on — a mutable array plus `subscribeToX(callback)`
// — so none of the ~15 components that read these arrays need to change,
// only the handful of write call sites.
//
// Cross-device "live" updates: the browser's "storage" event (what every
// store used before) only ever fires in OTHER tabs on the same device, so
// it can't do this job anymore — a change made on a different device has
// no event to listen for. Polling is the simplest thing that actually
// works across devices without a server push channel.
export const createRemoteListStore = (fetchList, { pollIntervalMs = 20000 } = {}) => {
  const items = [];
  const listeners = new Set();
  let pollHandle = null;

  const notify = () => listeners.forEach((cb) => cb());

  const hydrate = async () => {
    try {
      const next = await fetchList();
      items.length = 0;
      items.push(...next);
    } catch {
      // Offline/backend hiccup — keep showing whatever was already loaded
      // rather than blanking the page.
    } finally {
      notify();
    }
  };

  const subscribe = (callback) => {
    listeners.add(callback);
    if (!pollHandle) pollHandle = setInterval(hydrate, pollIntervalMs);
    return () => {
      listeners.delete(callback);
      if (listeners.size === 0 && pollHandle) {
        clearInterval(pollHandle);
        pollHandle = null;
      }
    };
  };

  hydrate();

  return { items, hydrate, subscribe };
};
