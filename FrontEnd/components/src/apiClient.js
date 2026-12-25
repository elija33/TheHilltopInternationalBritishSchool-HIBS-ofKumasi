// Thin fetch wrapper for the real backend (see /BackEnd). Every store that
// used to read/write localStorage directly now goes through this instead,
// so a submission only "succeeds" once the server has actually confirmed
// it — and a second browser/device can see the same data.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Gates admin-only endpoints until real per-role login (Phase 3) exists —
// see BackEnd/src/auth/middleware.js for why this is a stopgap, not real
// auth. Harmless to send on public endpoints; they ignore it.
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY || "";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const request = async (path, { method = "GET", body } = {}) => {
  if (!BASE_URL) {
    throw new ApiError(
      "This environment has no backend configured (VITE_API_BASE_URL is unset).",
      0,
    );
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(ADMIN_KEY ? { "x-admin-key": ADMIN_KEY } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }

  if (!res.ok) {
    let message = `Request failed (${res.status}).`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // Non-JSON error body — fall back to the generic message above.
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return null;
  return res.json();
};

export const apiGet = (path) => request(path);
export const apiPost = (path, body) => request(path, { method: "POST", body });
export const apiPut = (path, body) => request(path, { method: "PUT", body });
export const apiPatch = (path, body) => request(path, { method: "PATCH", body });
export const apiDelete = (path) => request(path, { method: "DELETE" });

// Builds a browser-usable URL for a server-relative path (e.g. the
// "/uploads/xyz.jpg" paths the backend returns for stored files).
export const apiFileUrl = (path) => (path && path.startsWith("/") ? `${BASE_URL}${path}` : path);
