import { useEffect, useRef, useState } from "react";
import { ensureSession, touchSession, checkSession, subscribeToSessions } from "./sessionStore";
import { performLogout } from "./logout";
import { WARNING_BEFORE_MS } from "./config";

const ACTIVITY_EVENTS = ["mousedown", "mousemove", "keydown", "scroll", "touchstart", "wheel"];
const ACTIVITY_THROTTLE_MS = 5000;

// Drives the idle-timeout warning/logout for one portal layout. `navigate`
// is passed in (rather than called internally) because useNavigate() only
// works inside a Router-rendered component, which this hook is always
// called from.
export const useIdleSession = ({ role, accountId, enabled, navigate }) => {
  const [warning, setWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const lastTouchRef = useRef(0);
  const loggingOutRef = useRef(false);
  // onActivity is registered once per effect run and must always see the
  // latest warning flag, not the one captured when the listener was added —
  // a ref (not the `warning` state var) is what makes that possible.
  const warningRef = useRef(false);
  const setWarningState = (value) => {
    warningRef.current = value;
    setWarning(value);
  };

  useEffect(() => {
    if (!enabled || !accountId) return;

    ensureSession(role, accountId);
    loggingOutRef.current = false;

    const logout = (reason) => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      performLogout({ role, accountId, reason, navigate });
    };

    const tick = () => {
      if (loggingOutRef.current) return;
      const result = checkSession(role, accountId);
      if (!result.ok) {
        logout(result.reason);
        return;
      }
      const remaining = result.idleLimit - result.idleElapsed;
      if (remaining <= WARNING_BEFORE_MS) {
        setWarningState(true);
        setSecondsLeft(Math.max(0, Math.ceil(remaining / 1000)));
      } else {
        setWarningState(false);
      }
    };

    // Once the warning is showing, background activity (a stray mouse
    // nudge, a browser auto-scroll) is ignored on purpose — only the
    // "Stay signed in" button or Escape (handled by the modal) count,
    // so the warning can't be dismissed without the user actually seeing it.
    const onActivity = () => {
      if (warningRef.current || loggingOutRef.current) return;
      const now = Date.now();
      if (now - lastTouchRef.current < ACTIVITY_THROTTLE_MS) return;
      lastTouchRef.current = now;
      touchSession(role, accountId);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") tick();
    };

    ACTIVITY_EVENTS.forEach((evt) =>
      document.addEventListener(evt, onActivity, { passive: true, capture: true }),
    );
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Wall-clock based (checkSession compares Date.now() against stored
    // timestamps), so a laptop sleeping through several missed ticks is
    // handled correctly the moment it wakes — no separate "did we sleep?"
    // detection needed.
    const intervalId = setInterval(tick, 1000);
    const unsubscribe = subscribeToSessions(tick);
    tick();

    return () => {
      ACTIVITY_EVENTS.forEach((evt) =>
        document.removeEventListener(evt, onActivity, { capture: true }),
      );
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearInterval(intervalId);
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, accountId, enabled]);

  const stayActive = () => {
    touchSession(role, accountId);
    lastTouchRef.current = Date.now();
    warningRef.current = false;
    setWarning(false);
  };

  const logoutNow = () => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    performLogout({ role, accountId, reason: "USER_LOGOUT", navigate });
  };

  return { warning, secondsLeft, stayActive, logoutNow };
};
