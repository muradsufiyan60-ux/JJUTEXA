import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Request, Response } from 'express';
import { createApp } from '../server/app.js';

const app = createApp();

/**
 * Vercel serverless entry point.
 *
 * `vercel.json` rewrites `/api/:route*` to `/api?__route=:route*` so all API
 * traffic reaches this single function while keeping the original route in the
 * query string. Restore that route before handing the request to Express.
 */
export default function handler(req: IncomingMessage, res: ServerResponse) {
  const rawUrl = req.url ?? '/api';
  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    const route = parsed.searchParams.get('__route');
    if (route !== null) {
      parsed.searchParams.delete('__route');
      const path = route ? `/api/${route.replace(/^\/+/, '')}` : '/api';
      const query = parsed.searchParams.toString();
      req.url = `${path}${query ? `?${query}` : ''}`;
    } else if (!parsed.pathname.startsWith('/api')) {
      // Fallback for a direct call to the function outside the rewrite.
      const query = parsed.searchParams.toString();
      req.url = `/api${parsed.pathname}${query ? `?${query}` : ''}`;
    }
  } catch {
    // Leave the URL untouched; Express will return its standard 404.
  }
  app(req as unknown as Request, res as unknown as Response);
}
