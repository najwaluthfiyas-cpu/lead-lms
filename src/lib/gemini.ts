import type { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-helium';

export class AiGatewayError extends Error {
  constructor(
    public readonly code: 'KEY_MISSING' | 'UPSTREAM_ERROR' | 'INVALID_JSON' | 'QUOTA_EXCEEDED',
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AiGatewayError';
  }
}

// M3 keeps external processing off even when an old environment contains a key.
function getGeminiClient(): GoogleGenAI {
  throw new AiGatewayError('KEY_MISSING', 503, 'AI service is unavailable.');
}

export interface StructuredGeminiRequest {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
}

/**
 * Calls Gemini server-side using the Interactions API (`ai.interactions.create`)
 * with `store: false` so employee prompts are not retained on provider servers.
 */
export async function callGeminiStructuredJson<T>(
  request: StructuredGeminiRequest,
): Promise<T> {
  const ai = getGeminiClient();

  try {
    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction: request.systemInstruction,
      input: request.input,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: request.schema,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new AiGatewayError(
        'INVALID_JSON',
        502,
        'The AI service returned an empty response. Please try again.',
      );
    }

    try {
      return JSON.parse(rawText) as T;
    } catch {
      throw new AiGatewayError(
        'INVALID_JSON',
        502,
        'The AI service returned an unreadable response format. Please try again.',
      );
    }
  } catch (err) {
    if (err instanceof AiGatewayError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      throw new AiGatewayError(
        'QUOTA_EXCEEDED',
        429,
        'AI request quota has been temporarily reached. Please try again shortly.',
      );
    }
    throw new AiGatewayError(
      'UPSTREAM_ERROR',
      502,
      'Unable to generate an AI response right now. Please try again later.',
    );
  }
}
