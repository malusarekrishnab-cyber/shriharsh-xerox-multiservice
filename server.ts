import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';
import {GoogleGenAI} from '@google/genai';

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

type AllowedModelId = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';

interface ServerAiConfig {
  enabled: boolean;
  publicChatbotEnabled: boolean;
  model: AllowedModelId;
  adminDailyLimit: number;
  publicDailyLimit: number;
}

interface TelemetryStore {
  connectionStatus: 'connected' | 'disabled' | 'unconfigured' | 'error';
  lastError: string;
  lastErrorAt: string;
  lastSuccessAt: string;
  istDate: string;
  totalAdminRequests: number;
  totalPublicRequests: number;
  todayAdminRequests: number;
  todayPublicRequests: number;
  activeRateLimitedCount: number;
}

interface VerifiedAdminUser {
  uid: string;
  email: string;
}

const PORT = Number(process.env.PORT) || 3000;
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const DEFAULT_AI_CONFIG: ServerAiConfig = {
  enabled: true,
  publicChatbotEnabled: true,
  model: 'gemini-4-hydrogen',
  adminDailyLimit: 120,
  publicDailyLimit: 200,
};

function loadFirebaseProjectConfig(): FirebaseAppletConfig {
  try {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), 'firebase-applet-config.json'),
      'utf8'
    );
    const parsed = JSON.parse(raw) as Partial<FirebaseAppletConfig>;
    return {
      projectId: parsed.projectId || '',
      firestoreDatabaseId: parsed.firestoreDatabaseId || '(default)',
    };
  } catch {
    return {projectId: '', firestoreDatabaseId: '(default)'};
  }
}

const FIREBASE_CONFIG = loadFirebaseProjectConfig();

const ADMIN_EMAIL_ALLOWLIST = new Set(
  [
    process.env.ADMIN_EMAIL_1 || process.env.VITE_ADMIN_EMAIL_1 || 'malusarekrishnab@gmail.com',
    process.env.ADMIN_EMAIL_2 || process.env.VITE_ADMIN_EMAIL_2 || 'shriharshxerox.admin@gmail.com',
  ]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

function getServerGeminiApiKey(): string {
  return (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
}

function getIstDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = getServerGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Certificate cache for Firebase ID Token verification
let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  if (Date.now() < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const resp = await fetch(GOOGLE_CERTS_URL);
  if (!resp.ok) {
    throw new Error(`Unable to fetch Firebase verification certificates (${resp.status}).`);
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const match = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = match ? Number(match[1]) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpiresAt = Date.now() + maxAgeSec * 1000;
  return cachedCerts;
}

function decodeBase64Url(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

async function verifyFirebaseAdminToken(idToken: string): Promise<VerifiedAdminUser> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token signature algorithm.');
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Token signing key was not found.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const signatureValid = verifier.verify(certPem, decodeBase64Url(sigB64));
  if (!signatureValid) {
    throw new Error('Invalid Firebase ID token signature.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Authentication session expired. Please sign in again.');
  }
  if (!payload.iat || payload.iat > nowSec + 300) {
    throw new Error('Token issued-at timestamp is invalid.');
  }
  if (FIREBASE_CONFIG.projectId) {
    if (payload.aud !== FIREBASE_CONFIG.projectId) {
      throw new Error('Token audience mismatch.');
    }
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_CONFIG.projectId}`) {
      throw new Error('Token issuer mismatch.');
    }
  }
  if (!payload.sub) {
    throw new Error('Token missing subject UID.');
  }
  const normalizedEmail = (payload.email || '').trim().toLowerCase();
  if (!payload.email_verified || !normalizedEmail) {
    throw new Error('Verified administrator email is required.');
  }
  if (!ADMIN_EMAIL_ALLOWLIST.has(normalizedEmail)) {
    throw new Error('Access denied: email is not on the administrator allowlist.');
  }

  return {
    uid: payload.sub,
    email: normalizedEmail,
  };
}

// Live Firestore AI settings cache (reads public non-secret siteConfig/ai doc)
let cachedAiConfig: ServerAiConfig = {...DEFAULT_AI_CONFIG};
let aiConfigFetchedAt = 0;

function sanitizeAiConfig(raw: Partial<ServerAiConfig> | null | undefined): ServerAiConfig {
  const model: AllowedModelId =
    raw?.model === 'gemini-3.1-flash-lite' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
  return {
    enabled: raw?.enabled !== false,
    publicChatbotEnabled: raw?.publicChatbotEnabled !== false,
    model,
    adminDailyLimit: Math.max(
      1,
      Math.min(5000, Math.round(Number(raw?.adminDailyLimit) || DEFAULT_AI_CONFIG.adminDailyLimit))
    ),
    publicDailyLimit: Math.max(
      1,
      Math.min(5000, Math.round(Number(raw?.publicDailyLimit) || DEFAULT_AI_CONFIG.publicDailyLimit))
    ),
  };
}

async function getActiveAiConfig(forceRefresh = false): Promise<ServerAiConfig> {
  if (!forceRefresh && Date.now() - aiConfigFetchedAt < 10_000) {
    return cachedAiConfig;
  }
  if (!FIREBASE_CONFIG.projectId) {
    return cachedAiConfig;
  }

  try {
    const dbName = encodeURIComponent(FIREBASE_CONFIG.firestoreDatabaseId || '(default)');
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/${dbName}/documents/siteConfig/ai`;
    const resp = await fetch(url);
    if (resp.ok) {
      const doc = (await resp.json()) as {
        fields?: {
          enabled?: {booleanValue?: boolean};
          publicChatbotEnabled?: {booleanValue?: boolean};
          model?: {stringValue?: string};
          adminDailyLimit?: {integerValue?: string; doubleValue?: number};
          publicDailyLimit?: {integerValue?: string; doubleValue?: number};
        };
      };
      if (doc.fields) {
        const f = doc.fields;
        cachedAiConfig = sanitizeAiConfig({
          enabled: f.enabled?.booleanValue ?? true,
          publicChatbotEnabled: f.publicChatbotEnabled?.booleanValue ?? true,
          model: f.model?.stringValue as AllowedModelId | undefined,
          adminDailyLimit: Number(
            f.adminDailyLimit?.integerValue ?? f.adminDailyLimit?.doubleValue ?? 120
          ),
          publicDailyLimit: Number(
            f.publicDailyLimit?.integerValue ?? f.publicDailyLimit?.doubleValue ?? 200
          ),
        });
      }
    }
    aiConfigFetchedAt = Date.now();
  } catch {
    // Retain last known config gracefully if network fetch fails
  }
  return cachedAiConfig;
}

// Usage & Rate-Limit Tracking
const telemetry: TelemetryStore = {
  connectionStatus: getServerGeminiApiKey() ? 'connected' : 'unconfigured',
  lastError: '',
  lastErrorAt: '',
  lastSuccessAt: '',
  istDate: getIstDateString(),
  totalAdminRequests: 0,
  totalPublicRequests: 0,
  todayAdminRequests: 0,
  todayPublicRequests: 0,
  activeRateLimitedCount: 0,
};

const ipWindowMap = new Map<string, number[]>();

function rollDailyTelemetryIfNeeded() {
  const today = getIstDateString();
  if (telemetry.istDate !== today) {
    telemetry.istDate = today;
    telemetry.todayAdminRequests = 0;
    telemetry.todayPublicRequests = 0;
    telemetry.activeRateLimitedCount = 0;
  }
}

function checkSlidingRateLimit(key: string, maxPerMinute: number): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const timestamps = (ipWindowMap.get(key) || []).filter((t) => t > windowStart);
  if (timestamps.length >= maxPerMinute) {
    telemetry.activeRateLimitedCount += 1;
    ipWindowMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  ipWindowMap.set(key, timestamps);
  return true;
}

function redactSensitiveNumbers(input: string): string {
  // Prevent accidental 12-digit Aadhaar numbers or 6-digit OTP strings from being sent to AI
  return input
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[REDACTED-ID]')
    .replace(/\b(otp|pin|password)\s*[:=-]?\s*\S+/gi, '$1: [REDACTED]');
}

function extractCleanErrorMessage(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {error?: {message?: string}; message?: string};
      if (parsed.error?.message) return parsed.error.message;
      if (parsed.message) return parsed.message;
    } catch {
      // Ignore JSON parse error
    }
  }
  return trimmed;
}

function classifyGeminiFailure(err: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const cleanMessage = extractCleanErrorMessage(raw);
  const lower = raw.toLowerCase();

  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message:
        'Gemini API rate limit or quota exceeded. Please retry shortly or check API quota limits in Settings > Secrets.',
    };
  }
  if (
    lower.includes('403') ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message:
        'Gemini API key was rejected or invalid. Please check GEMINI_API_KEY in .env or Settings > Secrets.',
    };
  }
  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    return {
      status: 503,
      code: 'MODEL_BUSY',
      message:
        'Gemini AI is temporarily experiencing high demand. Please try again in a few seconds.',
    };
  }
  if (lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 502,
      code: 'MODEL_NOT_FOUND',
      message:
        'Selected Gemini model is temporarily unavailable. Try switching between Gemini 4 Hydrogen and Gemini 3.1 Flash Lite.',
    };
  }
  return {
    status: 502,
    code: 'GEMINI_UPSTREAM_ERROR',
    message: cleanMessage || 'Unable to reach Gemini AI service right now.',
  };
}

async function generateWithRetry(params: {
  model: AllowedModelId;
  contents: string;
  systemInstruction: string;
}): Promise<string> {
  const ai = createGeminiClient();
  if (!ai) {
    throw Object.assign(
      new Error(
        'Gemini API key is not configured. Add GEMINI_API_KEY in .env or Settings > Secrets.'
      ),
      {statusCode: 503, code: 'API_NOT_CONFIGURED'}
    );
  }

  const fallbackModel: AllowedModelId =
    params.model === 'gemini-4-hydrogen' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
  const modelSequence: AllowedModelId[] = [params.model, fallbackModel];

  let lastErr: unknown = null;
  for (let attempt = 0; attempt < modelSequence.length; attempt += 1) {
    const targetModel = modelSequence[attempt];
    try {
      const response = await ai.models.generateContent({
        model: targetModel,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
        },
      });
      const text = (response.text || '').trim();
      telemetry.connectionStatus = 'connected';
      telemetry.lastError = '';
      telemetry.lastSuccessAt = new Date().toISOString();
      return text;
    } catch (err) {
      lastErr = err;
      const classified = classifyGeminiFailure(err);
      const isTransient = classified.status === 429 || classified.status === 503;
      if (isTransient && attempt < modelSequence.length - 1) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      telemetry.connectionStatus = 'error';
      telemetry.lastError = classified.message;
      telemetry.lastErrorAt = new Date().toISOString();
      throw Object.assign(new Error(classified.message), {
        statusCode: classified.status,
        code: classified.code,
      });
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('Gemini request failed.');
}

function buildTelemetrySnapshot(cfg: ServerAiConfig) {
  rollDailyTelemetryIfNeeded();
  const keyConfigured = Boolean(getServerGeminiApiKey());
  const connectionStatus = !keyConfigured
    ? 'unconfigured'
    : !cfg.enabled
      ? 'disabled'
      : telemetry.connectionStatus === 'error'
        ? 'error'
        : 'connected';

  return {
    keyConfigured,
    enabled: cfg.enabled,
    publicChatbotEnabled: cfg.publicChatbotEnabled,
    model: cfg.model,
    connectionStatus,
    lastError: telemetry.lastError,
    lastErrorAt: telemetry.lastErrorAt,
    lastSuccessAt: telemetry.lastSuccessAt,
    istDate: telemetry.istDate,
    totalAdminRequests: telemetry.totalAdminRequests,
    totalPublicRequests: telemetry.totalPublicRequests,
    todayAdminRequests: telemetry.todayAdminRequests,
    todayPublicRequests: telemetry.todayPublicRequests,
    adminDailyLimit: cfg.adminDailyLimit,
    publicDailyLimit: cfg.publicDailyLimit,
    activeRateLimitedCount: telemetry.activeRateLimitedCount,
  };
}

interface AdminAuthedRequest extends Request {
  adminUser?: VerifiedAdminUser;
}

async function requireAdminAuth(
  req: AdminAuthedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({
      error: 'Missing administrator authentication token.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  try {
    req.adminUser = await verifyFirebaseAdminToken(token);
    next();
  } catch (err) {
    res.status(403).json({
      error: err instanceof Error ? err.message : 'Unauthorized administrator request.',
      code: 'FORBIDDEN',
    });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  // Lightweight connectivity health check (never cached)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ok: true, timestamp: Date.now()});
  });

  // Public lightweight status endpoint (never returns API keys or sensitive admin usage data)
  app.get('/api/gemini/status', async (_req: Request, res: Response) => {
    const cfg = await getActiveAiConfig();
    res.json({
      enabled: cfg.enabled,
      publicChatbotEnabled: cfg.enabled && cfg.publicChatbotEnabled,
      keyConfigured: Boolean(getServerGeminiApiKey()),
      model: cfg.model,
    });
  });

  // Admin telemetry & config endpoints
  app.get(
    '/api/gemini/admin/telemetry',
    requireAdminAuth,
    async (_req: AdminAuthedRequest, res: Response) => {
      const cfg = await getActiveAiConfig(true);
      res.json(buildTelemetrySnapshot(cfg));
    }
  );

  app.post(
    '/api/gemini/admin/sync-config',
    requireAdminAuth,
    async (req: AdminAuthedRequest, res: Response) => {
      cachedAiConfig = sanitizeAiConfig(req.body as Partial<ServerAiConfig>);
      aiConfigFetchedAt = Date.now();
      res.json({telemetry: buildTelemetrySnapshot(cachedAiConfig)});
    }
  );

  app.post(
    '/api/gemini/admin/test',
    requireAdminAuth,
    async (req: AdminAuthedRequest, res: Response) => {
      const cfg = await getActiveAiConfig(true);
      if (!getServerGeminiApiKey()) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server environment. Configure GEMINI_API_KEY in Secrets.',
          code: 'API_NOT_CONFIGURED',
        });
        return;
      }
      if (!cfg.enabled) {
        res.status(403).json({
          error: 'Gemini AI is currently disabled in Admin Settings.',
          code: 'AI_DISABLED',
        });
        return;
      }
      const adminId = req.adminUser?.uid || req.ip || 'admin';
      if (!checkSlidingRateLimit(`admin:${adminId}`, 25)) {
        res.status(429).json({
          error: 'Too many AI test requests in one minute. Please wait briefly.',
          code: 'RATE_LIMITED',
        });
        return;
      }

      try {
        const reply = await generateWithRetry({
          model: cfg.model,
          systemInstruction:
            'Respond in one brief sentence confirming API connectivity for Shriharsh Xerox & Multi Services Admin Console.',
          contents: 'Confirm Gemini connection status is operational.',
        });
        rollDailyTelemetryIfNeeded();
        telemetry.totalAdminRequests += 1;
        telemetry.todayAdminRequests += 1;
        res.json({
          ok: true,
          message: reply || 'Gemini API connection verified.',
          model: cfg.model,
          telemetry: buildTelemetrySnapshot(cfg),
        });
      } catch (err) {
        const statusCode =
          (err as {statusCode?: number}).statusCode || 502;
        const code = (err as {code?: string}).code || 'GEMINI_UPSTREAM_ERROR';
        res.status(statusCode).json({
          error: err instanceof Error ? err.message : 'Connection test failed.',
          code,
        });
      }
    }
  );

  app.post(
    '/api/gemini/admin/daily-summary',
    requireAdminAuth,
    async (req: AdminAuthedRequest, res: Response) => {
      const cfg = await getActiveAiConfig();
      rollDailyTelemetryIfNeeded();

      if (!cfg.enabled) {
        res.status(403).json({
          error: 'Gemini AI is disabled in Admin Settings. Enable it to generate summaries.',
          code: 'AI_DISABLED',
        });
        return;
      }
      if (!getServerGeminiApiKey()) {
        res.status(503).json({
          error: 'Gemini API key is not configured on the server environment.',
          code: 'API_NOT_CONFIGURED',
        });
        return;
      }
      const adminKey = `admin:${req.adminUser?.uid || 'unknown'}`;
      if (!checkSlidingRateLimit(adminKey, 25)) {
        res.status(429).json({
          error: 'Rate limit reached (max 25 admin AI requests per minute).',
          code: 'RATE_LIMITED',
        });
        return;
      }
      if (telemetry.todayAdminRequests >= cfg.adminDailyLimit) {
        res.status(429).json({
          error: `Daily admin AI request limit (${cfg.adminDailyLimit}) reached. Adjust in Admin Settings or wait until tomorrow IST.`,
          code: 'DAILY_LIMIT_REACHED',
        });
        return;
      }

      const body = req.body as {
        istDate?: string;
        istDay?: string;
        istTime?: string;
        language?: 'en' | 'mr' | 'bilingual';
        metrics?: Record<string, unknown>;
      };

      const sanitizedContext = redactSensitiveNumbers(
        JSON.stringify({
          istDate: body.istDate,
          istDay: body.istDay,
          istTime: body.istTime,
          metrics: body.metrics || {},
        })
      );

      const langInstruction =
        body.language === 'mr'
          ? 'Write the daily summary strictly in clear professional Marathi (Devanagari script).'
          : body.language === 'bilingual'
            ? 'Provide a crisp English summary followed by a short Marathi summary.'
            : 'Write the daily summary in clear, actionable English.';

      try {
        const summary = await generateWithRetry({
          model: cfg.model,
          systemInstruction: `You are the Operations Intelligence Assistant for Shriharsh Xerox & Multi Services (Bhokarad, Kothara, Bhokardan, Jalna, Maharashtra).
${langInstruction}
Rules:
1. Base every number and item strictly on the provided authorized dashboard JSON. Never invent metrics, customer names, phone numbers, or prices.
2. Highlight: today's enquiry volume, pending backlog requiring follow-up, completed work, new or recently priced services, and 2-3 practical next actions for the center operator.
3. Keep response concise (under 240 words) with clear bullet points.`,
          contents: `Generate Today's Business Summary for the following verified dashboard metrics:\n${sanitizedContext}`,
        });

        telemetry.totalAdminRequests += 1;
        telemetry.todayAdminRequests += 1;

        res.json({
          summary,
          model: cfg.model,
          telemetry: buildTelemetrySnapshot(cfg),
        });
      } catch (err) {
        const statusCode = (err as {statusCode?: number}).statusCode || 502;
        const code = (err as {code?: string}).code || 'GEMINI_UPSTREAM_ERROR';
        res.status(statusCode).json({
          error: err instanceof Error ? err.message : 'Failed to generate daily summary.',
          code,
        });
      }
    }
  );

  app.post(
    '/api/gemini/admin/assist',
    requireAdminAuth,
    async (req: AdminAuthedRequest, res: Response) => {
      const cfg = await getActiveAiConfig();
      rollDailyTelemetryIfNeeded();

      if (!cfg.enabled) {
        res.status(403).json({
          error: 'Gemini AI is disabled in Admin Settings.',
          code: 'AI_DISABLED',
        });
        return;
      }
      if (!getServerGeminiApiKey()) {
        res.status(503).json({
          error: 'Gemini API key is not configured on the server environment.',
          code: 'API_NOT_CONFIGURED',
        });
        return;
      }
      const adminKey = `admin:${req.adminUser?.uid || 'unknown'}`;
      if (!checkSlidingRateLimit(adminKey, 25)) {
        res.status(429).json({
          error: 'Rate limit reached (max 25 admin AI requests per minute).',
          code: 'RATE_LIMITED',
        });
        return;
      }
      if (telemetry.todayAdminRequests >= cfg.adminDailyLimit) {
        res.status(429).json({
          error: `Daily admin AI request limit (${cfg.adminDailyLimit}) reached.`,
          code: 'DAILY_LIMIT_REACHED',
        });
        return;
      }

      const body = req.body as {
        task?: string;
        prompt?: string;
        language?: string;
        context?: Record<string, unknown>;
      };

      const userPrompt = redactSensitiveNumbers(String(body.prompt || '').trim().slice(0, 2000));
      if (!userPrompt) {
        res.status(400).json({error: 'Prompt cannot be empty.', code: 'BAD_REQUEST'});
        return;
      }

      const cleanContext = redactSensitiveNumbers(JSON.stringify(body.context || {}));
      const langRule =
        body.language === 'mr'
          ? 'Respond in polite, natural Marathi (Devanagari).'
          : body.language === 'bilingual'
            ? 'Provide both English and Marathi versions clearly labeled.'
            : 'Respond in clear, professional English.';

      try {
        const reply = await generateWithRetry({
          model: cfg.model,
          systemInstruction: `You are the private Admin Business Assistant for Shriharsh Xerox & Multi Services (Bhokarad, Kothara, Bhokardan, Jalna, Maharashtra).
Current task mode: ${String(body.task || 'qa_dashboard')}.
${langRule}
Strict guardrails:
- Only use the provided authorized admin dashboard context. Never fabricate figures, government fee circulars, or personal customer IDs.
- Never request or output Aadhaar numbers, OTPs, or passwords.
- When writing service descriptions or announcements, format them cleanly so the admin can copy-paste directly into the Admin Dashboard.
- Keep responses practical, well-structured, and under 320 words.`,
          contents: `Admin Request: ${userPrompt}\n\nAuthorized Dashboard Context:\n${cleanContext}`,
        });

        telemetry.totalAdminRequests += 1;
        telemetry.todayAdminRequests += 1;

        res.json({
          reply,
          model: cfg.model,
          telemetry: buildTelemetrySnapshot(cfg),
        });
      } catch (err) {
        const statusCode = (err as {statusCode?: number}).statusCode || 502;
        const code = (err as {code?: string}).code || 'GEMINI_UPSTREAM_ERROR';
        res.status(statusCode).json({
          error: err instanceof Error ? err.message : 'Assistant request failed.',
          code,
        });
      }
    }
  );

  // Public AI Customer Support Assistant
  app.post('/api/gemini/public/chat', async (req: Request, res: Response) => {
    const cfg = await getActiveAiConfig();
    rollDailyTelemetryIfNeeded();

    if (!cfg.enabled || !cfg.publicChatbotEnabled) {
      res.status(403).json({
        error: 'The AI customer support assistant is currently turned off by the shop admin.',
        code: 'AI_DISABLED',
      });
      return;
    }
    if (!getServerGeminiApiKey()) {
      res.status(503).json({
        error: 'AI assistant is temporarily unavailable. Please use our Enquiry Form or WhatsApp.',
        code: 'API_NOT_CONFIGURED',
      });
      return;
    }

    const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'visitor';
    if (!checkSlidingRateLimit(`pub:${clientIp}`, 10)) {
      res.status(429).json({
        error: 'Too many messages sent quickly. Please wait a minute or use our Enquiry Form.',
        code: 'RATE_LIMITED',
      });
      return;
    }
    if (telemetry.todayPublicRequests >= cfg.publicDailyLimit) {
      res.status(429).json({
        error: 'Daily AI support limit reached. Please contact Shriharsh Xerox & Multi Services directly.',
        code: 'DAILY_LIMIT_REACHED',
      });
      return;
    }

    const body = req.body as {
      message?: string;
      language?: 'mr' | 'en';
      history?: Array<{role?: string; text?: string}>;
      grounding?: Record<string, unknown>;
    };

    const userMsg = redactSensitiveNumbers(String(body.message || '').trim().slice(0, 700));
    if (!userMsg) {
      res.status(400).json({error: 'Please enter a question.', code: 'BAD_REQUEST'});
      return;
    }

    const historyText = (Array.isArray(body.history) ? body.history.slice(-6) : [])
      .map((m) => `${m.role === 'assistant' ? 'Assistant' : 'Customer'}: ${redactSensitiveNumbers(String(m.text || '').slice(0, 350))}`)
      .join('\n');

    const groundingJson = redactSensitiveNumbers(JSON.stringify(body.grounding || {}));
    const replyLang = body.language === 'mr' ? 'Marathi (Devanagari script)' : 'English';

    try {
      const reply = await generateWithRetry({
        model: cfg.model,
        systemInstruction: `You are the Customer Support Assistant for "Shriharsh Xerox & Multi Services" (श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस), located at Bhokarad, Kothara, Taluka Bhokardan, District Jalna, Maharashtra, India.
Primary reply language: ${replyLang} (match customer's language naturally if they ask in Marathi or English).

STRICT SAFETY & ACCURACY RULES (NEVER VIOLATE):
1. Only cite services, configured prices, availability statuses, required documents, opening hours, and contact details present in the Grounding Data below.
2. If a service's price says "Not published online" or "Contact shop desk", NEVER guess or invent a fee—state that exact fee is confirmed at the center desk.
3. NEVER invent Maharashtra government schemes, official deadlines, government fee circulars, or eligibility rules not in the Grounding Data.
4. NEVER claim or guess a customer's application status. If they ask about status, tell them to use the "Service Status" lookup section on the website with their Reference Number or contact the shop directly.
5. NEVER ask the customer to share Aadhaar numbers, OTPs, bank details, passwords, or private identity documents in chat.
6. Whenever you are uncertain, advise the customer to visit the center or submit the online Enquiry Form (/contact or /forms).
7. Keep answers warm, clear, and concise (under 160 words).`,
        contents: `Grounding Data:\n${groundingJson}\n\nRecent Conversation:\n${historyText}\n\nCustomer Question: ${userMsg}`,
      });

      telemetry.totalPublicRequests += 1;
      telemetry.todayPublicRequests += 1;

      res.json({
        reply,
        model: cfg.model,
      });
    } catch (err) {
      const statusCode = (err as {statusCode?: number}).statusCode || 502;
      const code = (err as {code?: string}).code || 'GEMINI_UPSTREAM_ERROR';
      res.status(statusCode).json({
        error: err instanceof Error ? err.message : 'Unable to process chat request.',
        code,
      });
    }
  });

  const httpServer = http.createServer(app);

  // Frontend Vite middleware (dev) or static dist serving (production)
  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : {server: httpServer},
        ws: {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Shriharsh Xerox & Multi Services server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
