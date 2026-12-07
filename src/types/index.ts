export type Language = 'mr' | 'en';

export interface BilingualText {
  mr: string;
  en: string;
}

export type ServiceCategoryId = string;

export type ServiceAvailabilityStatus =
  | 'available'
  | 'unavailable'
  | 'temporarily-closed'
  | 'coming-soon'
  | 'on-hold';

export type ServicePriceMode =
  | 'unset'
  | 'fixed'
  | 'starting'
  | 'free'
  | 'contact'
  | 'custom';

export interface ServiceCategory {
  id: ServiceCategoryId;
  number: string;
  name: BilingualText;
  shortDesc: BilingualText;
  image: string;
  imageAlt: BilingualText;
  active?: boolean;
  order?: number;
}

export interface ServiceItem {
  id: string;
  slug: string;
  categoryId: ServiceCategoryId;
  name: BilingualText;
  summary: BilingualText;
  details: BilingualText;
  processingInstructions?: BilingualText;
  documentsRequired: BilingualText[];
  keywords: string[];
  searchTokens?: string[];
  imageUrl?: string;
  featured?: boolean;
  active?: boolean;
  availabilityStatus?: ServiceAvailabilityStatus;
  priceMode?: ServicePriceMode;
  priceAmount?: number;
  priceLabel?: string;
  requiresOfficialAuthorization?: boolean;
  authorizationNote?: BilingualText;
}

export interface OpeningHourEntry {
  day: BilingualText;
  hours: BilingualText;
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
}

export interface BusinessConfig {
  marathiName: string;
  englishName: string;
  description?: BilingualText;
  address: BilingualText;
  phone: string;
  whatsappNumber: string;
  email: string;
  logoUrl?: string;
  shopImages?: string[];
  googleMapsLink?: string;
  aadhaarAuthorized: boolean;
  openingHoursPlaceholderNote: BilingualText;
  openingHours: OpeningHourEntry[];
  mapLocation: {
    placeQuery: string;
    label: BilingualText;
    lat: number | null;
    lng: number | null;
  };
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
  };
  holidayNotice?: {
    enabled: boolean;
    message: BilingualText;
    dateLabel?: string;
  };
}

export interface FAQItem {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export type NoticeBoardType =
  | 'announcement'
  | 'availability'
  | 'holiday'
  | 'important-date';

export interface NoticeBoardItem {
  id: string;
  title: BilingualText;
  message: BilingualText;
  type: NoticeBoardType;
  verifiedDate?: string;
  active: boolean;
  createdAt?: string;
}

export interface WebsiteContentConfig {
  heroTitle: BilingualText;
  heroSubtitle: BilingualText;
  heroBannerUrl?: string;
  aboutTitle: BilingualText;
  aboutSubtitle: BilingualText;
  servicesSectionTitle: BilingualText;
  servicesSectionSubtitle: BilingualText;
  contactSectionTitle: BilingualText;
  contactSectionSubtitle: BilingualText;
  footerTagline: BilingualText;
  footerDisclaimer: BilingualText;
  announcement: {
    enabled: boolean;
    text: BilingualText;
  };
  promotionalBanner: {
    enabled: boolean;
    title: BilingualText;
    description: BilingualText;
  };
  notices?: NoticeBoardItem[];
  faqItems: FAQItem[];
}

export type DynamicFormFieldType = 'text' | 'number' | 'dropdown' | 'date' | 'file';

export interface DynamicFormField {
  id: string;
  label: BilingualText;
  type: DynamicFormFieldType;
  required: boolean;
  options?: string[];
  order: number;
}

export interface DynamicForm {
  id: string;
  title: BilingualText;
  description: BilingualText;
  active: boolean;
  linkedServiceId?: string;
  fields: DynamicFormField[];
}

export type EnquiryStatus = 'pending' | 'in-progress' | 'completed';

export interface FormSubmissionResponseItem {
  fieldId: string;
  label: string;
  value: string;
  fileUrl?: string;
  fileName?: string;
}

export interface FormSubmissionRecord {
  id: string;
  formId: string;
  formTitle: string;
  customerName: string;
  customerPhone: string;
  responses: FormSubmissionResponseItem[];
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  village: string;
  serviceUsed: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type BhokardanAreaId = 'kothara' | 'bhokarad' | 'bhokardan';

export interface TestimonialEntry {
  id: string;
  clientName: BilingualText;
  role: BilingualText;
  location: BilingualText;
  areaId: BhokardanAreaId;
  serviceUsed: BilingualText;
  quote: BilingualText;
  rating?: number;
  isCustom?: boolean;
}

export interface TestimonialRecord {
  id: string;
  customerName: string;
  feedback: string;
  rating: number;
  areaId?: BhokardanAreaId;
  role?: string;
  location?: string;
  serviceUsed?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ServiceStatusStage =
  | 'received'
  | 'document-check'
  | 'portal-submitted'
  | 'ready-for-pickup';

export interface ServiceApplicationRecord {
  referenceNumber: string;
  applicantName: string;
  serviceName: BilingualText;
  stage: ServiceStatusStage;
  updatedAt: string;
  remarks: BilingualText;
  source: 'sample' | 'shop' | 'enquiry';
}

export type PricingCategoryId =
  | 'xerox-printing'
  | 'government-online'
  | 'agriculture-land';

export interface ServicePricingRow {
  id: string;
  categoryId: PricingCategoryId;
  serviceName: BilingualText;
  unit: BilingualText;
  fee: string;
  note: BilingualText;
}

export interface EnquirySubmission {
  id: string;
  referenceNumber?: string;
  name: string;
  phone: string;
  village: string;
  serviceName: string;
  message: string;
  status?: EnquiryStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  language: Language;
  createdAt: string;
}

export interface ActivityLogRecord {
  id: string;
  action: string;
  summary: string;
  adminEmail: string;
  adminUid: string;
  targetId?: string;
  createdAt: string;
}

export type GeminiModelId = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';

export interface AiSettingsConfig {
  enabled: boolean;
  publicChatbotEnabled: boolean;
  model: GeminiModelId;
  adminDailyLimit: number;
  publicDailyLimit: number;
  updatedAt?: string;
}

export interface AiTelemetryState {
  keyConfigured: boolean;
  enabled: boolean;
  publicChatbotEnabled: boolean;
  model: GeminiModelId;
  connectionStatus: 'connected' | 'disabled' | 'unconfigured' | 'error';
  lastError: string;
  lastErrorAt: string;
  lastSuccessAt: string;
  istDate: string;
  totalAdminRequests: number;
  totalPublicRequests: number;
  todayAdminRequests: number;
  todayPublicRequests: number;
  adminDailyLimit: number;
  publicDailyLimit: number;
  activeRateLimitedCount: number;
}

export type AiAssistantTaskType =
  | 'summarize_enquiries'
  | 'daily_summary'
  | 'write_service_description'
  | 'draft_customer_response'
  | 'suggest_announcement'
  | 'qa_dashboard'
  | 'organize_catalog';

export interface PublicChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  error?: boolean;
}

export type SeoPageKey = 'home' | 'services' | 'forms' | 'contact';

export interface SeoPageMeta {
  title: BilingualText;
  description: BilingualText;
}

export interface SeoMetaConfig {
  siteName: BilingualText;
  metaKeywords: string;
  serviceDetailSuffix: BilingualText;
  pages: Record<SeoPageKey, SeoPageMeta>;
  updatedAt?: string;
}

