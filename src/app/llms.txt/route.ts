import { buildLlmsText } from '@/lib/llms.mjs';

export const dynamic = 'force-static';

/**
 * Generated, not a static file. The content comes from the same route registry the
 * sitemap uses, so it cannot drift from the real route set the way the previous
 * public/llms.txt did.
 */
export function GET() {
  return new Response(buildLlmsText(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
