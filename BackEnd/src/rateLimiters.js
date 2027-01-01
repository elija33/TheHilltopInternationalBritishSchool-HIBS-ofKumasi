import { rateLimit } from "express-rate-limit";

// Defense in depth — generous enough not to bother normal portal use, but
// stops naive scripted abuse hitting the API in a tight loop. Applied
// app-wide in app.js.
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

// The public, unauthenticated submission endpoints (no admin key, anyone can
// call these) get a much tighter limit — they're the only routes a stranger
// can hit at all, and the obvious target for spam/abuse.
export const publicSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});
