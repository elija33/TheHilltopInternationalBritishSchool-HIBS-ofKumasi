// Shared, lightweight checks for the public (unauthenticated) submission
// endpoints — deliberately not a schema library, just the two things those
// endpoints actually need: a real-looking email, and a cap so one request
// can't stuff an unreasonable amount of text into a single column.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) => typeof value === "string" && EMAIL_RE.test(value.trim());

export const isWithinLength = (value, max) => typeof value !== "string" || value.length <= max;

export const jsonWithinLength = (value, max) => JSON.stringify(value ?? null).length <= max;
