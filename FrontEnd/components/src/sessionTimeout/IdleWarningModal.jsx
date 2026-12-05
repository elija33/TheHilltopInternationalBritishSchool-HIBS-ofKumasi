import React, { useEffect, useRef, useState } from "react";
import "./IdleWarningModal.css";

// Accessible "about to be signed out" dialog. role="alertdialog" + a manual
// two-item focus trap (not a library) since the dialog only ever has two
// buttons — pulling in a focus-trap dependency for that would be overkill.
const IdleWarningModal = ({ open, secondsLeft, onStay, onLogoutNow }) => {
  const stayBtnRef = useRef(null);
  const logoutBtnRef = useRef(null);
  const lastAnnouncedBucketRef = useRef(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (open) {
      stayBtnRef.current?.focus();
      lastAnnouncedBucketRef.current = null;
    }
  }, [open]);

  // Updated every second visually, but the screen-reader announcement only
  // changes every 10s so it isn't read out continuously.
  useEffect(() => {
    if (!open) return;
    const bucket = Math.ceil(secondsLeft / 10) * 10;
    if (bucket !== lastAnnouncedBucketRef.current) {
      lastAnnouncedBucketRef.current = bucket;
      setAnnouncement(
        `You will be signed out in ${secondsLeft} second${secondsLeft === 1 ? "" : "s"} unless you stay signed in.`,
      );
    }
  }, [open, secondsLeft]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onStay();
        return;
      }
      if (e.key === "Tab") {
        const focusable = [stayBtnRef.current, logoutBtnRef.current];
        const currentIndex = focusable.indexOf(document.activeElement);
        e.preventDefault();
        const nextIndex = e.shiftKey
          ? (currentIndex - 1 + focusable.length) % focusable.length
          : (currentIndex + 1) % focusable.length;
        focusable[nextIndex]?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, onStay]);

  if (!open) return null;

  return (
    <div className="idle-modal-overlay">
      <div
        className="idle-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-modal-title"
        aria-describedby="idle-modal-desc"
      >
        <h2 id="idle-modal-title">Still there?</h2>
        <p id="idle-modal-desc">
          You&rsquo;ve been inactive for a while. For your security, you&rsquo;ll be signed out
          in <strong>{secondsLeft}</strong> second{secondsLeft === 1 ? "" : "s"} unless you stay
          signed in.
        </p>
        <div aria-live="polite" aria-atomic="true" className="idle-modal-sr-only">
          {announcement}
        </div>
        <div className="idle-modal-actions">
          <button type="button" ref={stayBtnRef} className="idle-modal-stay" onClick={onStay}>
            Stay signed in
          </button>
          <button
            type="button"
            ref={logoutBtnRef}
            className="idle-modal-logout"
            onClick={onLogoutNow}
          >
            Log out now
          </button>
        </div>
      </div>
    </div>
  );
};

export default IdleWarningModal;
