import {AiSettingsConfig, GeminiModelId} from '../types';

/**
 * Centralized Gemini AI Frontend Configuration
 *
 * Security notes:
 * - Never store, bundle, or read raw Gemini API keys inside frontend JavaScript.
 * - All Gemini SDK calls execute exclusively on the backend Express server (`server.ts`),
 *   which reads `process.env.GEMINI_API_KEY` (or `process.env.VITE_GEMINI_API_KEY` if set in server env).
 */

export const DEFAULT_GEMINI_MODEL: GeminiModelId = 'gemini-4-hydrogen';

export const ALLOWED_GEMINI_MODELS: Array<{
  id: GeminiModelId;
  label: string;
  description: string;
}> = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen (Recommended Default)',
    description: 'Balanced accuracy and speed for summaries, Marathi/English writing, and Q&A.',
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash Lite',
    description: 'Lightweight model for fast public support chat and quick suggestions.',
  },
];

export const DEFAULT_AI_SETTINGS: AiSettingsConfig = {
  enabled: true,
  publicChatbotEnabled: true,
  model: DEFAULT_GEMINI_MODEL,
  adminDailyLimit: 120,
  publicDailyLimit: 200,
};

export const GEMINI_API_ENDPOINTS = {
  publicStatus: '/api/gemini/status',
  publicChat: '/api/gemini/public/chat',
  adminTelemetry: '/api/gemini/admin/telemetry',
  adminSyncConfig: '/api/gemini/admin/sync-config',
  adminTest: '/api/gemini/admin/test',
  adminDailySummary: '/api/gemini/admin/daily-summary',
  adminAssist: '/api/gemini/admin/assist',
} as const;

export interface ParsedGeminiClientError {
  code: string;
  message: string;
  isQuotaOrRateLimit: boolean;
  isDisabled: boolean;
  isUnconfigured: boolean;
}

export function parseGeminiApiError(
  status: number,
  payload: {error?: string; code?: string} | null
): ParsedGeminiClientError {
  const rawMessage = payload?.error || `AI request failed with status ${status}.`;
  const code = payload?.code || (status === 429 ? 'RATE_LIMITED' : 'AI_ERROR');

  return {
    code,
    message: rawMessage,
    isQuotaOrRateLimit:
      status === 429 ||
      code === 'QUOTA_EXCEEDED' ||
      code === 'RATE_LIMITED' ||
      code === 'DAILY_LIMIT_REACHED' ||
      rawMessage.toLowerCase().includes('quota') ||
      rawMessage.toLowerCase().includes('rate limit'),
    isDisabled: status === 403 && code === 'AI_DISABLED',
    isUnconfigured: status === 503 || code === 'API_NOT_CONFIGURED',
  };
}
