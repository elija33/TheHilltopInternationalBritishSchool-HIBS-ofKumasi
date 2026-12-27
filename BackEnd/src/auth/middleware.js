// Real per-role login (bcrypt + JWT, using hash.js/jwt.js) is Phase 3 —
// today's frontend admin portals still accept any password, so there's no
// real login yet to issue a token this middleware could verify. Until then,
// this is a stopgap: admin-only routes require a shared key (set as
// ADMIN_API_KEY here and VITE_ADMIN_API_KEY in the frontend), just enough
// to keep family data and content-editing off the open internet. Replace
// this with real requireAuth/requireRole once Phase 3 lands.
export const requireAdminKey = (req, res, next) => {
  const provided = req.get("x-admin-key");
  if (!process.env.ADMIN_API_KEY || provided !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};
