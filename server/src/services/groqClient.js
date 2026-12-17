import Groq from 'groq-sdk';
import { config } from '../config/index.js';
import { AppError } from '../utils/errors.js';

let client = null;
function getClient() {
  if (!config.groq.apiKey) {
    throw new AppError(
      'GROQ_API_KEY is not configured. Add it to server/.env to run analyses.',
      503,
      'GROQ_NOT_CONFIGURED'
    );
  }
  if (!client) client = new Groq({ apiKey: config.groq.apiKey });
  return client;
}

/**
 * Calls Groq's chat completions and forces a JSON object response.
 * This is the "chained prompts" mechanism: each agent and the final
 * synthesis step is one of these calls, composed by orchestrator.js.
 */
export async function completeJSON({ system, user, temperature = 0.3, maxTokens = 1000 }) {
  const groq = getClient();

  const completion = await groq.chat.completions.create({
    model: config.groq.model,
    temperature,
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });

  const raw = completion.choices?.[0]?.message?.content;
  if (!raw) throw new AppError('Groq returned an empty response.', 502, 'GROQ_EMPTY_RESPONSE');

  try {
    return JSON.parse(raw);
  } catch {
    throw new AppError('Groq returned malformed JSON.', 502, 'GROQ_BAD_JSON');
  }
}

export async function completeText({ system, user, temperature = 0.4, maxTokens = 800 }) {
  const groq = getClient();
  const completion = await groq.chat.completions.create({
    model: config.groq.model,
    temperature,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
  return completion.choices?.[0]?.message?.content?.trim() || '';
}
