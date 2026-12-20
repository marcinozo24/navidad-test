import {
  MAMA_RESPONSE_SCHEMA,
  buildMamaInput,
  buildMamaSystemInstruction,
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
    return jsonResponse({ error: 'Nieprawidłowe dane żądania.' }, 400);
  }

  const userMessage = String(body.message ?? '').trim().slice(0, 2500);
  if (!userMessage) {
    return jsonResponse({ error: 'Wiadomość nie może być pusta.' }, 400);
  }

  const result = await callGeminiInteraction(context.env, {
    systemInstruction: buildMamaSystemInstruction(),
    input: buildMamaInput(userMessage),
    thinkingLevel: 'low',
    responseSchema: MAMA_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
  });

  if ('error' in result) {
    return jsonResponse({ error: result.error }, result.status);
  }

  try {
    const parsed = JSON.parse(result.text) as {
      accepted?: boolean;
      reply?: string;
      feedback?: string;
    };
    return jsonResponse({
      accepted: Boolean(parsed.accepted),
      reply: String(parsed.reply || 'Dziękuję, kochanie! Teraz wszystko rozumiem 😊'),
      feedback: String(parsed.feedback || ''),
    });
  } catch {
    return jsonResponse({ error: 'Błąd odczytu odpowiedzi z modelu AI.' }, 502);
  }
}
