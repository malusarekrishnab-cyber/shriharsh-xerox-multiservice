import {GEMINI_API_ENDPOINTS, parseGeminiApiError} from '../config/gemini';
import {auth} from '../lib/firebase';
import {
  AiAssistantTaskType,
  AiSettingsConfig,
  AiTelemetryState,
  BusinessConfig,
  DynamicForm,
  Language,
  ServiceCategory,
  ServiceItem,
} from '../types';

async function getAdminAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Administrator sign-in session is required.');
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function postJson<T>(
  url: string,
  body: unknown,
  headers: Record<string, string>
): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const payload = (await res.json().catch(() => null)) as
    | (T & {error?: string; code?: string})
    | null;

  if (!res.ok) {
    const parsed = parseGeminiApiError(res.status, payload);
    const err = new Error(parsed.message);
    (err as Error & {code?: string; isQuotaOrRateLimit?: boolean}).code = parsed.code;
    (err as Error & {isQuotaOrRateLimit?: boolean}).isQuotaOrRateLimit =
      parsed.isQuotaOrRateLimit;
    throw err;
  }
  if (!payload) {
    throw new Error('Empty response received from AI backend.');
  }
  return payload;
}

export async function fetchPublicAiStatus(): Promise<{
  enabled: boolean;
  publicChatbotEnabled: boolean;
  keyConfigured: boolean;
  model: string;
}> {
  const res = await fetch(GEMINI_API_ENDPOINTS.publicStatus);
  if (!res.ok) {
    return {
      enabled: false,
      publicChatbotEnabled: false,
      keyConfigured: false,
      model: 'gemini-4-hydrogen',
    };
  }
  return res.json();
}

export async function fetchAdminAiTelemetry(): Promise<AiTelemetryState> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch(GEMINI_API_ENDPOINTS.adminTelemetry, {headers});
  const payload = (await res.json().catch(() => null)) as
    | (AiTelemetryState & {error?: string; code?: string})
    | null;
  if (!res.ok || !payload) {
    const parsed = parseGeminiApiError(res.status, payload);
    throw new Error(parsed.message);
  }
  return payload;
}

export async function syncAdminAiConfigToServer(
  config: AiSettingsConfig
): Promise<AiTelemetryState> {
  const headers = await getAdminAuthHeaders();
  const data = await postJson<{telemetry: AiTelemetryState}>(
    GEMINI_API_ENDPOINTS.adminSyncConfig,
    config,
    headers
  );
  return data.telemetry;
}

export async function testAdminGeminiConnection(): Promise<{
  ok: boolean;
  message: string;
  model: string;
  telemetry: AiTelemetryState;
}> {
  const headers = await getAdminAuthHeaders();
  return postJson(GEMINI_API_ENDPOINTS.adminTest, {}, headers);
}

export interface DailySummaryRequestPayload {
  istDate: string;
  istDay: string;
  istTime: string;
  language: 'en' | 'mr' | 'bilingual';
  metrics: {
    todayTotalEnquiries: number;
    pendingEnquiries: number;
    completedEnquiries: number;
    totalEnquiriesAllTime: number;
    totalServices: number;
    activeServices: number;
    inactiveServices: number;
    newlyAddedServicesToday: string[];
    configuredPriceServicesCount: number;
    recentConfiguredPrices: Array<{name: string; priceSummary: string}>;
    recentActivities: Array<{action: string; summary: string; time: string}>;
    todayEnquiryTopics: string[];
  };
}

export async function requestAiDailySummary(
  payload: DailySummaryRequestPayload
): Promise<{summary: string; model: string; telemetry: AiTelemetryState}> {
  const headers = await getAdminAuthHeaders();
  return postJson(GEMINI_API_ENDPOINTS.adminDailySummary, payload, headers);
}

export interface AdminAssistPayload {
  task: AiAssistantTaskType;
  prompt: string;
  language: Language | 'bilingual';
  context: {
    istDateTime: string;
    totalServices: number;
    activeServices: number;
    totalForms: number;
    pendingEnquiriesCount: number;
    completedEnquiriesCount: number;
    serviceTitles: string[];
    categories: Array<{name: string; count: number}>;
    formsSummary: Array<{title: string; fieldCount: number; active: boolean}>;
    recentEnquirySummaries: Array<{
      serviceName: string;
      status: string;
      village: string;
      messageSnippet: string;
    }>;
    recentLogs: Array<{action: string; summary: string}>;
  };
}

export async function requestAdminAiAssist(
  payload: AdminAssistPayload
): Promise<{reply: string; model: string; telemetry: AiTelemetryState}> {
  const headers = await getAdminAuthHeaders();
  return postJson(GEMINI_API_ENDPOINTS.adminAssist, payload, headers);
}

export function buildPublicGroundingSnapshot(
  services: ServiceItem[],
  categories: ServiceCategory[],
  business: BusinessConfig
) {
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  return {
    business: {
      marathiName: business.marathiName,
      englishName: business.englishName,
      address: business.address,
      phone: business.phone || '',
      whatsappNumber: business.whatsappNumber || '',
      email: business.email || '',
      aadhaarAuthorized: Boolean(business.aadhaarAuthorized),
      openingHours: business.openingHours.map((h) => ({
        day: h.day.en,
        hours: h.isClosed
          ? 'Closed'
          : h.openTime && h.closeTime
            ? `${h.openTime} - ${h.closeTime}`
            : h.hours.en,
      })),
    },
    services: services
      .filter((s) => s.active !== false)
      .slice(0, 60)
      .map((s) => {
        let priceInfo = 'Not published online (visit or contact the shop desk)';
        if (s.priceMode === 'fixed' && typeof s.priceAmount === 'number') {
          priceInfo = `₹${s.priceAmount} (fixed)`;
        } else if (s.priceMode === 'starting' && typeof s.priceAmount === 'number') {
          priceInfo = `Starting from ₹${s.priceAmount}`;
        } else if (s.priceMode === 'free') {
          priceInfo = 'Free';
        } else if (s.priceMode === 'contact') {
          priceInfo = 'Contact shop desk for price';
        } else if (s.priceMode === 'custom' && s.priceLabel) {
          priceInfo = s.priceLabel;
        }
        return {
          nameMr: s.name.mr,
          nameEn: s.name.en,
          category: categoryNameById.get(s.categoryId)?.en || s.categoryId,
          status: s.availabilityStatus || 'available',
          price: priceInfo,
          documents: s.documentsRequired.map((d) => d.en).slice(0, 12),
          summaryEn: s.summary.en,
          requiresOfficialAuthorization: Boolean(s.requiresOfficialAuthorization),
        };
      }),
  };
}

export async function requestPublicCustomerChat(input: {
  message: string;
  language: Language;
  history: Array<{role: 'user' | 'assistant'; text: string}>;
  grounding: ReturnType<typeof buildPublicGroundingSnapshot>;
}): Promise<{reply: string; model: string}> {
  return postJson(GEMINI_API_ENDPOINTS.publicChat, input, {
    'Content-Type': 'application/json',
  });
}

export function buildAdminFormsOverview(forms: DynamicForm[]) {
  return forms.slice(0, 25).map((f) => ({
    title: `${f.title.en} / ${f.title.mr}`,
    fieldCount: f.fields.length,
    active: f.active,
  }));
}
