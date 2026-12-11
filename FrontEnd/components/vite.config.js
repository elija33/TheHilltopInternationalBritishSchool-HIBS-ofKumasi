import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // `vite preview` (what Railway runs via `npm start`, see railway.json) by
  // default rejects any request whose Host header it doesn't recognize —
  // Railway's generated *.up.railway.app domains aren't known in advance,
  // so without this every request to the deployed site 403s.
  preview: {
    allowedHosts: true,
  },
});
