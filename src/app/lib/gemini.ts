/**
 * gemini.ts — Google Gemini SDK wrapper (Interactions API).
 *
 * Lazy singleton so the server starts normally when GEMINI_API_KEY is not
 * configured. All AI operations call getGemini() first, which throws a
 * ServiceUnavailableError with a clear message when the key is absent.
 *
 * SECURITY:
 *  - GEMINI_API_KEY stays server-side only — never sent to the browser,
 *    never in NEXT_PUBLIC_* env vars, never logged.
 *  - No data is sent to Gemini before access control is verified by
 *    the calling service.
 */

import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env';
import { ServiceUnavailableError } from '../errors';

/** Gemini model for all shipment investigations. */
export const INVESTIGATION_MODEL = 'gemini-3.8-flash' as const;

/** Fallback model when primary is under high demand. */
export const INVESTIGATION_MODEL_FALLBACK = 'gemini-1.5-flash' as const;

/** Hard output cap — a full investigation fits well within 2000 tokens. */
export const MAX_INVESTIGATION_TOKENS = 2000;

export type GeminiClient = GoogleGenAI;

let _client: GoogleGenAI | null = null;

export function isGeminiConfigured(): boolean {
  return !!env.GEMINI_API_KEY;
}

export function getGemini(): GoogleGenAI {
  if (_client) return _client;

  if (!env.GEMINI_API_KEY) {
    throw new ServiceUnavailableError(
      'AI investigation is not configured. Set GEMINI_API_KEY to enable this feature.',
    );
  }

  _client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

  return _client;
}

// ── Test helper ───────────────────────────────────────────────────────────────

export function _resetGeminiClient(): void {
  _client = null;
}
