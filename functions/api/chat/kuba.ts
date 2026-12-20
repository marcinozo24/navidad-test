import {
  KUBA_RESPONSE_SCHEMA,
  KUBA_RUBRICS,
  buildKubaInput,
  buildKubaSystemInstruction,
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
    return jsonResponse({ error: 'Nieprawidłowe dane żądania.' }, 400);
  }

  const step = Number(body.step ?? 0);
  const userMessage = String(body.message ?? '').trim().slice(0, 2000);
  const history = sanitizeMessages(body.history);

  if (!userMessage) {
    return jsonResponse({ error: 'Wiadomość nie może być pusta.' }, 400);
  }

  if (!Number.isInteger(step) || step < 0 || step >= KUBA_RUBRICS.length) {
    return jsonResponse({
      accepted: true,
      reply: 'Dzięki! Wszystko już mamy dogadane, napisz jeszcze mamie i Lucíi 👍',
      feedback: '',
    });
  }

  const result = await callGeminiInteraction(context.env, {
    systemInstruction: buildKubaSystemInstruction(step),
    input: buildKubaInput(step, userMessage, history),
    thinkingLevel: 'medium',
    responseSchema: KUBA_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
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
      reply: String(
        parsed.reply || 'Hmm, nie do końca rozumiem – możesz to doprecyzować zgodnie z głosówką?'
      ),
      feedback: String(parsed.feedback || ''),
    });
  } catch {
    return jsonResponse({ error: 'Błąd odczytu odpowiedzi z modelu AI.' }, 502);
  }
}
