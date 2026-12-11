import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // backend/app.js serves the built app as static files from <repo-root>/build
  // (same as the Vite setup did), so the frontend is exported statically.
  // `npm run build` copies the export there - see scripts/copy-export.mjs.
  output: 'export',
  reactStrictMode: true,
  // The repo root has its own lockfile; pin Turbopack to this app.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
};

export default nextConfig;
