import type { IncomingMessage, ServerResponse } from 'http';
import { createApiApp } from '../src/server/apiApp.js';

const app = createApiApp();

type VercelRequest = IncomingMessage & {
  query?: Record<string, string | string[] | undefined>;
};

export default function handler(req: VercelRequest, res: ServerResponse) {
  const rawUrl = req.url || '/';
  if (!rawUrl.startsWith('/api/')) {
    const pathParam = req.query?.path;
    const segments = Array.isArray(pathParam)
      ? pathParam.join('/')
      : typeof pathParam === 'string'
        ? pathParam
        : '';
    if (segments) {
      req.url = `/api/${segments.replace(/^\/+/, '')}`;
    }
  }
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
