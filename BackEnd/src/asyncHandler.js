// Express 4 doesn't catch a rejected promise from an async route handler —
// it becomes an unhandled rejection and crashes the whole process (every
// route handler below is async, since every one of them queries Postgres).
// Wrapping each one in this routes the error to Express's error-handling
// middleware (app.js) instead, which replies 500 and keeps the server up.
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
