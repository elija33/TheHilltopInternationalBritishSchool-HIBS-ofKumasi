// Registry for the spec's "save unsaved drafts before logout" requirement.
// Any form with in-progress, not-yet-submitted state can register a save
// callback; when idle/absolute timeout or an explicit logout is about to
// happen, every registered callback runs in parallel and logout waits for
// them (each individually capped so one stuck save can't block the others
// or the logout itself forever).
const callbacks = new Set();

export const registerBeforeSessionEnd = (fn) => {
  callbacks.add(fn);
  return () => callbacks.delete(fn);
};

const withTimeout = (fn, ms) =>
  Promise.race([
    Promise.resolve().then(fn),
    new Promise((resolve) => setTimeout(resolve, ms)),
  ]).catch(() => {
    // A draft-save failure must never block logout — the user is signed out
    // either way, just possibly with that one draft unsaved.
  });

export const runBeforeSessionEnd = async (timeoutMs = 5000) => {
  await Promise.allSettled([...callbacks].map((fn) => withTimeout(fn, timeoutMs)));
};
