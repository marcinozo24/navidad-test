import {
  buildLuciaInput,
  buildLuciaSystemInstruction,
  sanitizeMessages,
} from '../../../shared/chatPrompts';
import {
  callGeminiInteraction,
  jsonResponse,
  readJsonBody,
  type PagesContext,
} from '../../_shared/gemini';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const body = await readJsonBody(context.request);
  if (!body) {
    return jsonResponse({ error: 'Solicitud inválida o demasiado grande.' }, 400);
  }

  const userMessage = String(body.message ?? '').trim().slice(0, 2000);
  const mode = body.mode === 'final' ? 'final' : 'followup';
  const history = sanitizeMessages(body.history);

  if (!userMessage) {
    return jsonResponse({ error: 'El mensaje no puede estar vacío.' }, 400);
  }

  const result = await callGeminiInteraction(context.env, {
    systemInstruction: buildLuciaSystemInstruction(mode),
    input: buildLuciaInput(userMessage, history),
    thinkingLevel: 'low',
  });

  if ('error' in result) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse({ reply: result.text });
}
