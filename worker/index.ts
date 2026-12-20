import { onRequestPost as kubaPost } from '../functions/api/chat/kuba';
import { onRequestPost as luciaPost } from '../functions/api/chat/lucia';
import { onRequestPost as mamaPost } from '../functions/api/chat/mama';
import { jsonResponse, type CloudflareEnv } from '../functions/_shared/gemini';

interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv extends CloudflareEnv {
  ASSETS: AssetFetcher;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/chat/lucia') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }
      return luciaPost({ request, env });
    }

    if (url.pathname === '/api/chat/kuba') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }
      return kubaPost({ request, env });
    }

    if (url.pathname === '/api/chat/mama') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }
      return mamaPost({ request, env });
    }

    return env.ASSETS.fetch(request);
  },
};
