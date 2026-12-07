import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {DEFAULT_AI_SETTINGS} from '../config/gemini';
import {DEFAULT_BUSINESS_CONFIG} from '../config/businessConfig';
import {DEFAULT_SEO_CONFIG} from '../config/defaultSeo';
import {DEFAULT_WEBSITE_CONTENT} from '../config/defaultContent';
import {LEGACY_SERVICE_CATEGORY_MAP, SERVICE_CATEGORIES, SERVICES} from '../data/services';
import {db} from '../lib/firebase';
import {OperationType, handleFirestoreError} from '../lib/firestoreErrors';
import {seedInitialFirestoreData} from '../services/firestoreService';
import {
  ActivityLogRecord,
  AiSettingsConfig,
  BusinessConfig,
  DynamicForm,
  EnquirySubmission,
  FormSubmissionRecord,
  NewsletterSubscriberRecord,
  SeoMetaConfig,
  ServiceCategory,
  ServiceItem,
  TestimonialRecord,
  WebsiteContentConfig,
} from '../types';
import {useAuth} from './AuthContext';

const PUBLIC_CACHE_STORAGE_KEY = 'shriharsh_public_cache_v1';

interface CachedPublicSnapshot {
  categories?: ServiceCategory[] | null;
  services?: ServiceItem[] | null;
  forms?: DynamicForm[] | null;
  testimonials?: TestimonialRecord[];
  business?: BusinessConfig | null;
  content?: WebsiteContentConfig | null;
  ai?: AiSettingsConfig | null;
  seo?: SeoMetaConfig | null;
  savedAt?: string;
}

function readPublicSnapshotCache(): CachedPublicSnapshot {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PUBLIC_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CachedPublicSnapshot;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePublicSnapshotPatch(patch: Partial<CachedPublicSnapshot>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = readPublicSnapshotCache();
    const next: CachedPublicSnapshot = {
      ...current,
      ...patch,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PUBLIC_CACHE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage quota or private mode restrictions
  }
}

function normalizeBusinessData(data: Partial<BusinessConfig>): BusinessConfig {
  return {
    ...DEFAULT_BUSINESS_CONFIG,
    ...data,
    address: {...DEFAULT_BUSINESS_CONFIG.address, ...(data.address ?? {})},
    openingHours:
      Array.isArray(data.openingHours) && data.openingHours.length > 0
        ? data.openingHours
        : DEFAULT_BUSINESS_CONFIG.openingHours,
    holidayNotice: data.holidayNotice
      ? {
          enabled: Boolean(data.holidayNotice.enabled),
          message: {
            mr: data.holidayNotice.message?.mr || '',
            en: data.holidayNotice.message?.en || '',
          },
          dateLabel: data.holidayNotice.dateLabel || '',
        }
      : DEFAULT_BUSINESS_CONFIG.holidayNotice,
    mapLocation: {
      ...DEFAULT_BUSINESS_CONFIG.mapLocation,
      ...(data.mapLocation ?? {}),
    },
    socialLinks: {
      ...DEFAULT_BUSINESS_CONFIG.socialLinks,
      ...(data.socialLinks ?? {}),
    },
  };
}

function normalizeContentData(data: Partial<WebsiteContentConfig>): WebsiteContentConfig {
  return {
    ...DEFAULT_WEBSITE_CONTENT,
    ...data,
    notices: Array.isArray(data.notices) ? data.notices : [],
    faqItems:
      Array.isArray(data.faqItems) && data.faqItems.length > 0
        ? data.faqItems
        : DEFAULT_WEBSITE_CONTENT.faqItems,
  };
}

function normalizeSeoData(data: Partial<SeoMetaConfig>): SeoMetaConfig {
  return {
    ...DEFAULT_SEO_CONFIG,
    ...data,
    siteName: {...DEFAULT_SEO_CONFIG.siteName, ...(data.siteName ?? {})},
    serviceDetailSuffix: {
      ...DEFAULT_SEO_CONFIG.serviceDetailSuffix,
      ...(data.serviceDetailSuffix ?? {}),
    },
    pages: {
      home: {
        title: {
          ...DEFAULT_SEO_CONFIG.pages.home.title,
          ...(data.pages?.home?.title ?? {}),
        },
        description: {
          ...DEFAULT_SEO_CONFIG.pages.home.description,
          ...(data.pages?.home?.description ?? {}),
        },
      },
      services: {
        title: {
          ...DEFAULT_SEO_CONFIG.pages.services.title,
          ...(data.pages?.services?.title ?? {}),
        },
        description: {
          ...DEFAULT_SEO_CONFIG.pages.services.description,
          ...(data.pages?.services?.description ?? {}),
        },
      },
      forms: {
        title: {
          ...DEFAULT_SEO_CONFIG.pages.forms.title,
          ...(data.pages?.forms?.title ?? {}),
        },
        description: {
          ...DEFAULT_SEO_CONFIG.pages.forms.description,
          ...(data.pages?.forms?.description ?? {}),
        },
      },
      contact: {
        title: {
          ...DEFAULT_SEO_CONFIG.pages.contact.title,
          ...(data.pages?.contact?.title ?? {}),
        },
        description: {
          ...DEFAULT_SEO_CONFIG.pages.contact.description,
          ...(data.pages?.contact?.description ?? {}),
        },
      },
    },
  };
}

interface SiteDataContextValue {
  // Public real-time views (active-only for public visitors)
  categories: ServiceCategory[];
  services: ServiceItem[];
  forms: DynamicForm[];
  testimonials: TestimonialRecord[];
  content: WebsiteContentConfig;
  aiConfig: AiSettingsConfig;
  seoConfig: SeoMetaConfig;
  businessFromFirestore: BusinessConfig | null;
  loadingPublic: boolean;
  firestoreUnavailable: boolean;
  lastSyncedAt: string | null;
  refreshPublicData: () => Promise<boolean>;

  // Admin real-time collections (populated strictly when isAuthorizedAdmin)
  allCategories: ServiceCategory[];
  allServices: ServiceItem[];
  allForms: DynamicForm[];
  allTestimonials: TestimonialRecord[];
  enquiries: EnquirySubmission[];
  formSubmissions: FormSubmissionRecord[];
  subscribers: NewsletterSubscriberRecord[];
  activityLogs: ActivityLogRecord[];
  adminLoading: boolean;
  getServiceBySlugLive: (slug: string) => ServiceItem | undefined;
  getCategoryByIdLive: (id: string) => ServiceCategory | undefined;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

function formatFirestoreDate(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    try {
      return (val as {toDate: () => Date}).toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  return new Date().toISOString();
}

function mapTestimonialSnapshotDoc(id: string, raw: Record<string, unknown>): TestimonialRecord {
  const area =
    raw.areaId === 'kothara' || raw.areaId === 'bhokarad'
      ? raw.areaId
      : ('bhokardan' as const);
  return {
    id,
    customerName: String(raw.customerName || ''),
    feedback: String(raw.feedback || ''),
    rating: Math.max(1, Math.min(5, Number(raw.rating) || 5)),
    areaId: area,
    role: typeof raw.role === 'string' ? raw.role : '',
    location: typeof raw.location === 'string' ? raw.location : '',
    serviceUsed: typeof raw.serviceUsed === 'string' ? raw.serviceUsed : '',
    active: raw.active !== false,
    createdAt: formatFirestoreDate(raw.createdAt),
    updatedAt: formatFirestoreDate(raw.updatedAt),
  };
}

export function SiteDataProvider({children}: {children: React.ReactNode}) {
  const {authReady, isAuthorizedAdmin} = useAuth();
  const initialCache = useMemo(() => readPublicSnapshotCache(), []);

  const [fsPublicCategories, setFsPublicCategories] = useState<ServiceCategory[] | null>(
    () => initialCache.categories ?? null
  );
  const [fsPublicServices, setFsPublicServices] = useState<ServiceItem[] | null>(
    () => initialCache.services ?? null
  );
  const [fsPublicForms, setFsPublicForms] = useState<DynamicForm[] | null>(
    () => initialCache.forms ?? null
  );
  const [fsPublicTestimonials, setFsPublicTestimonials] = useState<TestimonialRecord[]>(
    () => initialCache.testimonials ?? []
  );
  const [businessFromFirestore, setBusinessFromFirestore] =
    useState<BusinessConfig | null>(() => initialCache.business ?? null);
  const [contentFromFirestore, setContentFromFirestore] =
    useState<WebsiteContentConfig | null>(() => initialCache.content ?? null);
  const [aiFromFirestore, setAiFromFirestore] = useState<AiSettingsConfig | null>(
    () => initialCache.ai ?? null
  );
  const [seoFromFirestore, setSeoFromFirestore] = useState<SeoMetaConfig | null>(
    () => initialCache.seo ?? null
  );
  const [loadingPublic, setLoadingPublic] = useState(
    () => !initialCache.categories && !initialCache.services
  );
  const [firestoreUnavailable, setFirestoreUnavailable] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    () => initialCache.savedAt ?? null
  );

  // Admin collections
  const [allCategories, setAllCategories] = useState<ServiceCategory[]>([]);
  const [allServices, setAllServices] = useState<ServiceItem[]>([]);
  const [allForms, setAllForms] = useState<DynamicForm[]>([]);
  const [allTestimonials, setAllTestimonials] = useState<TestimonialRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquirySubmission[]>([]);
  const [formSubmissions, setFormSubmissions] = useState<FormSubmissionRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const markPublicSynced = useCallback(() => {
    setFirestoreUnavailable(false);
    setLastSyncedAt(new Date().toISOString());
  }, []);

  const handlePublicListenerFailure = useCallback((path: string, err: unknown) => {
    setLoadingPublic(false);
    setFirestoreUnavailable(true);
    console.warn(`Firestore public listener (${path}) temporarily unavailable:`, err);
  }, []);

  // Explicitly refreshes dynamic Firestore collections from server (when internet returns or Retry clicked)
  const refreshPublicData = useCallback(async (): Promise<boolean> => {
    try {
      const [
        catSnap,
        svcSnap,
        formSnap,
        tstSnap,
        bizSnap,
        contentSnap,
        aiSnap,
        seoSnap,
      ] = await Promise.allSettled([
        getDocsFromServer(query(collection(db, 'categories'), where('active', '==', true))),
        getDocsFromServer(query(collection(db, 'services'), where('active', '==', true))),
        getDocsFromServer(query(collection(db, 'forms'), where('active', '==', true))),
        getDocsFromServer(
          query(collection(db, 'testimonials'), where('active', '==', true))
        ),
        getDocFromServer(doc(db, 'siteConfig', 'business')),
        getDocFromServer(doc(db, 'siteConfig', 'content')),
        getDocFromServer(doc(db, 'siteConfig', 'ai')),
        getDocFromServer(doc(db, 'siteConfig', 'seo')),
      ]);

      let anySucceeded = false;
      const cachePatch: Partial<CachedPublicSnapshot> = {};

      if (catSnap.status === 'fulfilled') {
        anySucceeded = true;
        if (!catSnap.value.empty) {
          const list = catSnap.value.docs
            .map((d) => d.data() as ServiceCategory)
            .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
          setFsPublicCategories(list);
          cachePatch.categories = list;
        }
      }

      if (svcSnap.status === 'fulfilled') {
        anySucceeded = true;
        if (!svcSnap.value.empty) {
          const list = svcSnap.value.docs.map((d) => d.data() as ServiceItem);
          setFsPublicServices(list);
          cachePatch.services = list;
        }
      }

      if (formSnap.status === 'fulfilled') {
        anySucceeded = true;
        const list = formSnap.value.docs.map((d) => d.data() as DynamicForm);
        setFsPublicForms(list);
        cachePatch.forms = list;
      }

      if (tstSnap.status === 'fulfilled') {
        anySucceeded = true;
        const list = tstSnap.value.docs
          .map((d) => mapTestimonialSnapshotDoc(d.id, d.data() as Record<string, unknown>))
          .filter((item) => item.customerName && item.feedback)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setFsPublicTestimonials(list);
        cachePatch.testimonials = list;
      }

      if (bizSnap.status === 'fulfilled') {
        anySucceeded = true;
        if (bizSnap.value.exists()) {
          const normalized = normalizeBusinessData(
            bizSnap.value.data() as Partial<BusinessConfig>
          );
          setBusinessFromFirestore(normalized);
          cachePatch.business = normalized;
        }
      }

      if (contentSnap.status === 'fulfilled') {
        anySucceeded = true;
        if (contentSnap.value.exists()) {
          const normalized = normalizeContentData(
            contentSnap.value.data() as Partial<WebsiteContentConfig>
          );
          setContentFromFirestore(normalized);
          cachePatch.content = normalized;
        }
      }

      if (aiSnap.status === 'fulfilled') {
        anySucceeded = true;
        if (aiSnap.value.exists()) {
          const normalized: AiSettingsConfig = {
            ...DEFAULT_AI_SETTINGS,
            ...(aiSnap.value.data() as Partial<AiSettingsConfig>),
          };
          setAiFromFirestore(normalized);
          cachePatch.ai = normalized;
        }
      }

      if (seoSnap.status === 'fulfilled') {
        anySucceeded = true;
        if (seoSnap.value.exists()) {
          const normalized = normalizeSeoData(seoSnap.value.data() as Partial<SeoMetaConfig>);
          setSeoFromFirestore(normalized);
          cachePatch.seo = normalized;
        }
      }

      if (anySucceeded) {
        writePublicSnapshotPatch(cachePatch);
        markPublicSynced();
        setLoadingPublic(false);
        return true;
      }

      setFirestoreUnavailable(true);
      setLoadingPublic(false);
      return false;
    } catch {
      setFirestoreUnavailable(true);
      setLoadingPublic(false);
      return false;
    }
  }, [markPublicSynced]);

  // Public real-time Firestore listeners (resilient: never throws or redirects on network/Firebase failure)
  useEffect(() => {
    const catQuery = query(
      collection(db, 'categories'),
      where('active', '==', true)
    );
    const svcQuery = query(collection(db, 'services'), where('active', '==', true));
    const formQuery = query(collection(db, 'forms'), where('active', '==', true));

    const unsubCat = onSnapshot(
      catQuery,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => d.data() as ServiceCategory)
            .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
          setFsPublicCategories(list);
          writePublicSnapshotPatch({categories: list});
        } else if (!snap.metadata.fromCache) {
          setFsPublicCategories(null);
        }
        setLoadingPublic(false);
        if (!snap.metadata.fromCache) markPublicSynced();
      },
      (err) => handlePublicListenerFailure('categories', err)
    );

    const unsubSvc = onSnapshot(
      svcQuery,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => d.data() as ServiceItem);
          setFsPublicServices(list);
          writePublicSnapshotPatch({services: list});
        } else if (!snap.metadata.fromCache) {
          setFsPublicServices(null);
        }
        if (!snap.metadata.fromCache) markPublicSynced();
      },
      (err) => handlePublicListenerFailure('services', err)
    );

    const unsubForms = onSnapshot(
      formQuery,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as DynamicForm);
        if (list.length > 0 || !snap.metadata.fromCache) {
          setFsPublicForms(list);
          writePublicSnapshotPatch({forms: list});
        }
        if (!snap.metadata.fromCache) markPublicSynced();
      },
      (err) => handlePublicListenerFailure('forms', err)
    );

    const unsubBiz = onSnapshot(
      doc(db, 'siteConfig', 'business'),
      (snap) => {
        if (snap.exists()) {
          const normalized = normalizeBusinessData(snap.data() as Partial<BusinessConfig>);
          setBusinessFromFirestore(normalized);
          writePublicSnapshotPatch({business: normalized});
        }
        if (!snap.metadata.fromCache) markPublicSynced();
      },
      (err) => handlePublicListenerFailure('siteConfig/business', err)
    );

    const unsubContent = onSnapshot(
      doc(db, 'siteConfig', 'content'),
      (snap) => {
        if (snap.exists()) {
          const normalized = normalizeContentData(
            snap.data() as Partial<WebsiteContentConfig>
          );
          setContentFromFirestore(normalized);
          writePublicSnapshotPatch({content: normalized});
        }
        if (!snap.metadata.fromCache) markPublicSynced();
      },
      (err) => handlePublicListenerFailure('siteConfig/content', err)
    );

    const unsubAi = onSnapshot(
      doc(db, 'siteConfig', 'ai'),
      (snap) => {
        if (snap.exists()) {
          const normalized: AiSettingsConfig = {
            ...DEFAULT_AI_SETTINGS,
            ...(snap.data() as Partial<AiSettingsConfig>),
          };
          setAiFromFirestore(normalized);
          writePublicSnapshotPatch({ai: normalized});
        }
      },
      () => {
        // Fallback smoothly to defaults/cached values if siteConfig/ai is unavailable
      }
    );

    const unsubSeo = onSnapshot(
      doc(db, 'siteConfig', 'seo'),
      (snap) => {
        if (snap.exists()) {
          const normalized = normalizeSeoData(snap.data() as Partial<SeoMetaConfig>);
          setSeoFromFirestore(normalized);
          writePublicSnapshotPatch({seo: normalized});
        }
      },
      () => {
        // Fallback smoothly to defaults/cached values if siteConfig/seo is unavailable
      }
    );

    const unsubTestimonialsPublic = onSnapshot(
      query(collection(db, 'testimonials'), where('active', '==', true)),
      (snap) => {
        const list = snap.docs
          .map((d) => mapTestimonialSnapshotDoc(d.id, d.data() as Record<string, unknown>))
          .filter((item) => item.customerName && item.feedback)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        if (list.length > 0 || !snap.metadata.fromCache) {
          setFsPublicTestimonials(list);
          writePublicSnapshotPatch({testimonials: list});
        }
        if (!snap.metadata.fromCache) markPublicSynced();
      },
      () => {
        // Keep cached testimonials gracefully on temporary network failure
      }
    );

    // Refresh live prices, notices, and announcements automatically when connectivity returns
    const handleOnlineReconnect = () => {
      void refreshPublicData();
    };
    window.addEventListener('online', handleOnlineReconnect);

    return () => {
      unsubCat();
      unsubSvc();
      unsubForms();
      unsubBiz();
      unsubContent();
      unsubAi();
      unsubSeo();
      unsubTestimonialsPublic();
      window.removeEventListener('online', handleOnlineReconnect);
    };
  }, [handlePublicListenerFailure, markPublicSynced, refreshPublicData]);

  // Admin real-time subscriptions (only attached when verified allowlisted admin)
  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) {
      setAllCategories([]);
      setAllServices([]);
      setAllForms([]);
      setAllTestimonials([]);
      setEnquiries([]);
      setFormSubmissions([]);
      setSubscribers([]);
      setActivityLogs([]);
      return;
    }

    setAdminLoading(true);
    void seedInitialFirestoreData().catch(() => {
      // Handled safely via error logger if rejected
    });

    const unsubAllCats = onSnapshot(
      collection(db, 'categories'),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as ServiceCategory)
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
        setAllCategories(list);
        setAdminLoading(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
    );

    const unsubAllSvcs = onSnapshot(
      collection(db, 'services'),
      (snap) => {
        setAllServices(snap.docs.map((d) => d.data() as ServiceItem));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'services')
    );

    const unsubAllForms = onSnapshot(
      collection(db, 'forms'),
      (snap) => {
        setAllForms(snap.docs.map((d) => d.data() as DynamicForm));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'forms')
    );

    const unsubEnquiries = onSnapshot(
      query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')),
      (snap) => {
        setEnquiries(
          snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              referenceNumber: raw.referenceNumber || d.id,
              name: raw.name || '',
              phone: raw.phone || '',
              village: raw.village || '',
              serviceName: raw.serviceName || '',
              message: raw.message || '',
              status: raw.status || 'pending',
              createdAt: formatFirestoreDate(raw.createdAt),
              updatedAt: formatFirestoreDate(raw.updatedAt),
            } as EnquirySubmission;
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
    );

    const unsubSubs = onSnapshot(
      query(collection(db, 'formSubmissions'), orderBy('createdAt', 'desc')),
      (snap) => {
        setFormSubmissions(
          snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              formId: raw.formId || '',
              formTitle: raw.formTitle || '',
              customerName: raw.customerName || '',
              customerPhone: raw.customerPhone || '',
              responses: Array.isArray(raw.responses) ? raw.responses : [],
              status: raw.status || 'pending',
              createdAt: formatFirestoreDate(raw.createdAt),
              updatedAt: formatFirestoreDate(raw.updatedAt),
            } as FormSubmissionRecord;
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'formSubmissions')
    );

    const unsubNewsletter = onSnapshot(
      query(collection(db, 'newsletterSubscribers'), orderBy('createdAt', 'desc')),
      (snap) => {
        setSubscribers(
          snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              email: raw.email || '',
              language: raw.language === 'en' ? 'en' : 'mr',
              createdAt: formatFirestoreDate(raw.createdAt),
            } as NewsletterSubscriberRecord;
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'newsletterSubscribers')
    );

    const unsubLogs = onSnapshot(
      query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc')),
      (snap) => {
        setActivityLogs(
          snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              action: raw.action || '',
              summary: raw.summary || '',
              adminEmail: raw.adminEmail || '',
              adminUid: raw.adminUid || '',
              targetId: raw.targetId,
              createdAt: formatFirestoreDate(raw.createdAt),
            } as ActivityLogRecord;
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'activity_logs')
    );

    const unsubAllTestimonials = onSnapshot(
      query(collection(db, 'testimonials'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAllTestimonials(
          snap.docs.map((d) => mapTestimonialSnapshotDoc(d.id, d.data() as Record<string, unknown>))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'testimonials')
    );

    return () => {
      unsubAllCats();
      unsubAllSvcs();
      unsubAllForms();
      unsubEnquiries();
      unsubSubs();
      unsubNewsletter();
      unsubLogs();
      unsubAllTestimonials();
    };
  }, [authReady, isAuthorizedAdmin]);

  const categories = useMemo(() => {
    if (!fsPublicCategories) return SERVICE_CATEGORIES;
    const byId = new Map(fsPublicCategories.map((c) => [c.id, c]));
    const hasAllEight = SERVICE_CATEGORIES.every((c) => byId.has(c.id));
    if (hasAllEight) {
      return fsPublicCategories.filter((c) => c.id !== 'government-online');
    }
    const merged: ServiceCategory[] = SERVICE_CATEGORIES.map((canon) => byId.get(canon.id) ?? canon);
    for (const cat of fsPublicCategories) {
      if (cat.id !== 'government-online' && !merged.some((m) => m.id === cat.id)) {
        merged.push(cat);
      }
    }
    return merged.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  }, [fsPublicCategories]);

  const services = useMemo(() => {
    if (!fsPublicServices) return SERVICES;
    const mapped = fsPublicServices.map((svc) =>
      svc.categoryId === 'government-online'
        ? {...svc, categoryId: LEGACY_SERVICE_CATEGORY_MAP[svc.id] ?? 'government-services'}
        : svc
    );
    const existingIds = new Set(mapped.map((s) => s.id));
    const missingStarter = SERVICES.filter((s) => !existingIds.has(s.id));
    return [...mapped, ...missingStarter];
  }, [fsPublicServices]);
  const forms = useMemo(() => fsPublicForms ?? [], [fsPublicForms]);
  const testimonials = fsPublicTestimonials;
  const content = useMemo(
    () => contentFromFirestore ?? DEFAULT_WEBSITE_CONTENT,
    [contentFromFirestore]
  );
  const aiConfig = useMemo(
    () => aiFromFirestore ?? DEFAULT_AI_SETTINGS,
    [aiFromFirestore]
  );
  const seoConfig = useMemo(
    () => seoFromFirestore ?? DEFAULT_SEO_CONFIG,
    [seoFromFirestore]
  );

  const getServiceBySlugLive = (slug: string) =>
    services.find((s) => s.slug === slug);

  const getCategoryByIdLive = (id: string) =>
    categories.find((c) => c.id === id);

  return (
    <SiteDataContext.Provider
      value={{
        categories,
        services,
        forms,
        testimonials,
        content,
        aiConfig,
        seoConfig,
        businessFromFirestore,
        loadingPublic,
        firestoreUnavailable,
        lastSyncedAt,
        refreshPublicData,
        allCategories,
        allServices,
        allForms,
        allTestimonials,
        enquiries,
        formSubmissions,
        subscribers,
        activityLogs,
        adminLoading,
        getServiceBySlugLive,
        getCategoryByIdLive,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used within SiteDataProvider');
  }
  return ctx;
}
