// Every image/document upload in this app already gets turned into a
// `data:<mime>;base64,<...>` URL client-side before it's sent (see
// FrontEnd's imageUpload.js / ApplicationForm.jsx — compression + base64
// read happens in the browser, consistently, everywhere). Rather than
// introduce a second, multipart upload path alongside that, this just
// decodes that same data URL server-side and writes it to the Railway
// volume as a real file — the frontend's upload code doesn't change at
// all, only what happens to the result once it reaches the server.
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";
if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

const DATA_URL_RE = /^data:([^;]+);base64,(.+)$/s;

// Returns the public path (e.g. "/uploads/<uuid>.jpg") to store in the DB,
// or null if `dataUrl` isn't a data: URL (already a stored path, or empty).
export const saveDataUrl = (dataUrl, { originalFilename } = {}) => {
  if (!dataUrl) return null;
  const match = DATA_URL_RE.exec(dataUrl);
  if (!match) return null;

  const [, mimeType, base64] = match;
  const extFromName = originalFilename ? path.extname(originalFilename) : "";
  const ext = extFromName || EXT_BY_MIME[mimeType] || "";
  const filename = `${randomUUID()}${ext}`;
  writeFileSync(path.join(UPLOAD_DIR, filename), Buffer.from(base64, "base64"));
  return { publicPath: `/uploads/${filename}`, mimeType, sizeBytes: Buffer.byteLength(base64, "base64") };
};

export const uploadsStaticDir = UPLOAD_DIR;
