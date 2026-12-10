import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/**
 * Static export, deliberately.
 *
 * The storefront is prerendered here and uploaded to Cloudflare Workers as
 * static assets. That means: no remote build minutes, no CI, no Vercel project.
 * The only dynamic path is POST /api/anfrage, which the Worker handles and
 * writes to KV.
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { unoptimized: true },
  outputFileTracingRoot: here,
};

export default nextConfig;
