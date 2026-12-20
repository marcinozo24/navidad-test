import { resolveModelName } from '../../shared/chatPrompts';

export interface CloudflareEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  GEMINI_API_BASE_URL?: string;
}

export interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

export interface InteractionCallOptions {
  systemInstruction: string;
  input: string;
  thinkingLevel: 'low' | 'medium';
  responseSchema?: Record<string, unknown>;
}

const DEFAULT_API_BASE = 'https://generativelanguage.googleapis.com';
const MAX_BODY_BYTES = 32 * 1024;

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (!raw || raw.length > MAX_BODY_BYTES) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function resolveApiBaseUrl(raw?: string): string {
  const trimmed = String(raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_API_BASE;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return DEFAULT_API_BASE;
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '169.254.169.254'
    ) {
      return DEFAULT_API_BASE;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return DEFAULT_API_BASE;
  }
}

function extractOutputText(data: unknown): string {
  if (!data || typeof data !== 'object') return '';
  const obj = data as {
    output_text?: unknown;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.steps)) {
    const textParts: string[] = [];
    for (const step of obj.steps) {
      if (step && step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item && item.type === 'text' && typeof item.text === 'string') {
            textParts.push(item.text);
          }
        }
      }
    }
    return textParts.join('').trim();
  }
  return '';
}

export async function callGeminiInteraction(
  env: CloudflareEnv,
  options: InteractionCallOptions
): Promise<{ text: string } | { error: string; status: number }> {
  const apiKey = String(env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      error: 'Falta configurar GEMINI_API_KEY en el servidor (Cloudflare Pages → Settings → Environment variables).',
      status: 503,
    };
  }

  const baseUrl = resolveApiBaseUrl(env.GEMINI_API_BASE_URL);
  const model = resolveModelName(env.GEMINI_MODEL);

  const payload: Record<string, unknown> = {
    model,
    system_instruction: options.systemInstruction,
    input: options.input,
    generation_config: { thinking_level: options.thinkingLevel },
    store: false,
  };

  if (options.responseSchema) {
    payload.response_format = {
      type: 'text',
      mime_type: 'application/json',
      schema: options.responseSchema,
    };
  }

  const response = await fetch(`${baseUrl}/v1beta/interactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'User-Agent': 'aistudio-build',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errText = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) {
        errText = errJson.error.message;
      }
    } catch {
      // ignore invalid JSON error payload
    }
    return { error: errText, status: response.status >= 400 && response.status < 600 ? response.status : 502 };
  }

  const data: unknown = await response.json();
  const text = extractOutputText(data);
  if (!text) {
    return { error: 'El modelo no devolvió ninguna respuesta.', status: 502 };
  }
  return { text };
}
