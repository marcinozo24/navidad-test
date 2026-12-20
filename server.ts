import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  KUBA_RESPONSE_SCHEMA,
  KUBA_RUBRICS,
  MAMA_RESPONSE_SCHEMA,
  buildKubaInput,
  buildKubaSystemInstruction,
  buildLuciaInput,
  buildLuciaSystemInstruction,
  buildMamaInput,
  buildMamaSystemInstruction,
  resolveModelName,
  sanitizeMessages,
} from './shared/chatPrompts.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  const baseUrl = process.env.GEMINI_API_BASE_URL?.trim();
  const httpOptions: { headers: Record<string, string>; baseUrl?: string } = {
    headers: { 'User-Agent': 'aistudio-build' },
  };
  if (baseUrl) {
    try {
      const parsed = new URL(baseUrl);
      if (parsed.protocol === 'https:') {
        httpOptions.baseUrl = baseUrl;
      }
    } catch {
      // ignore invalid override and keep default endpoint
    }
  }
  return new GoogleGenAI({ apiKey, httpOptions });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat/lucia', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Falta configurar GEMINI_API_KEY en el servidor (Settings > Secrets).',
      });
      return;
    }

    const userMessage = String(req.body?.message ?? '').trim().slice(0, 2000);
    const mode = req.body?.mode === 'final' ? 'final' : 'followup';
    const history = sanitizeMessages(req.body?.history);

    if (!userMessage) {
      res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: resolveModelName(process.env.GEMINI_MODEL),
        system_instruction: buildLuciaSystemInstruction(mode),
        input: buildLuciaInput(userMessage, history),
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'El modelo no devolvió ninguna respuesta.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error de conexión con la API de Gemini.';
      console.error('[/api/chat/lucia]', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/chat/kuba', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Brak skonfigurowanego klucza GEMINI_API_KEY na serwerze (Settings > Secrets).',
      });
      return;
    }

    const step = Number(req.body?.step ?? 0);
    const userMessage = String(req.body?.message ?? '').trim().slice(0, 2000);
    const history = sanitizeMessages(req.body?.history);

    if (!userMessage) {
      res.status(400).json({ error: 'Wiadomość nie może być pusta.' });
      return;
    }

    if (!Number.isInteger(step) || step < 0 || step >= KUBA_RUBRICS.length) {
      res.json({
        accepted: true,
        reply: 'Dzięki! Wszystko już mamy dogadane, napisz jeszcze mamie i Lucíi 👍',
        feedback: '',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: resolveModelName(process.env.GEMINI_MODEL),
        system_instruction: buildKubaSystemInstruction(step),
        input: buildKubaInput(step, userMessage, history),
        generation_config: { thinking_level: 'medium' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: KUBA_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw) as {
        accepted?: boolean;
        reply?: string;
        feedback?: string;
      };

      res.json({
        accepted: Boolean(parsed.accepted),
        reply: String(
          parsed.reply || 'Hmm, nie do końca rozumiem – możesz to doprecyzować zgodnie z głosówką?'
        ),
        feedback: String(parsed.feedback || ''),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Błąd weryfikacji odpowiedzi przez Gemini API.';
      console.error('[/api/chat/kuba]', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/chat/mama', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Brak skonfigurowanego klucza GEMINI_API_KEY na serwerze (Settings > Secrets).',
      });
      return;
    }

    const userMessage = String(req.body?.message ?? '').trim().slice(0, 2500);
    if (!userMessage) {
      res.status(400).json({ error: 'Wiadomość nie może być pusta.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: resolveModelName(process.env.GEMINI_MODEL),
        system_instruction: buildMamaSystemInstruction(),
        input: buildMamaInput(userMessage),
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: MAMA_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw) as {
        accepted?: boolean;
        reply?: string;
        feedback?: string;
      };

      res.json({
        accepted: Boolean(parsed.accepted),
        reply: String(parsed.reply || 'Dziękuję, kochanie! Teraz wszystko rozumiem 😊'),
        feedback: String(parsed.feedback || ''),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Błąd połączenia z Gemini API.';
      console.error('[/api/chat/mama]', message);
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    // Vite 8 injects /@vite/client and unconditionally attempts a WebSocket connection
    // even with hmr: false and ws: false, causing unhandled rejections behind the proxy.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript; charset=utf-8').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
    decline: noop,
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay {
  constructor() {}
}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
