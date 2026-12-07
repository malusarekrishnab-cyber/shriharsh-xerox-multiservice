import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type QueryConstraint,
} from 'firebase/firestore';
import {getDownloadURL, ref, uploadBytes} from 'firebase/storage';
import {DEFAULT_AI_SETTINGS} from '../config/gemini';
import {DEFAULT_BUSINESS_CONFIG} from '../config/businessConfig';
import {DEFAULT_SEO_CONFIG} from '../config/defaultSeo';
import {DEFAULT_WEBSITE_CONTENT} from '../config/defaultContent';
import {LEGACY_SERVICE_CATEGORY_MAP, SERVICE_CATEGORIES, SERVICES} from '../data/services';
import {auth, db, storage} from '../lib/firebase';
import {OperationType, handleFirestoreError} from '../lib/firestoreErrors';
import {
  AiSettingsConfig,
  BusinessConfig,
  DynamicForm,
  EnquiryStatus,
  FormSubmissionResponseItem,
  Language,
  SeoMetaConfig,
  ServiceAvailabilityStatus,
  ServiceCategory,
  ServiceItem,
  ServiceStatusStage,
  TestimonialRecord,
  WebsiteContentConfig,
} from '../types';

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned.length >= 2 ? cleaned.slice(0, 110) : `svc-${Date.now().toString().slice(-6)}`;
}

export function sanitizeDocId(prefix: string, raw?: string): string {
  const base = (raw || `${prefix}-${Date.now()}`)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
  return base.length >= 2 ? base : `${prefix}-${Date.now()}`;
}

export function extractQueryTerms(raw: string): string[] {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return [];
  const rawParts = cleaned.split(/[\s,;:|]+/).filter(Boolean);
  const subParts = cleaned
    .split(/[\s,;:|()[\]./\\\-_]+/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 2);

  const combined = Array.from(new Set([...rawParts, ...subParts]))
    .map((t) => t.slice(0, 60))
    .filter((t) => t.length >= 1);

  return combined.slice(0, 10);
}

export function buildServiceSearchTokens(
  service: Pick<
    ServiceItem,
    'name' | 'summary' | 'keywords' | 'slug' | 'categoryId' | 'documentsRequired'
  >
): string[] {
  const tokenSet = new Set<string>();

  const addWordAndPrefixes = (word: string, includePrefixes: boolean) => {
    const clean = word.trim().toLowerCase().slice(0, 60);
    if (!clean || clean.length < 2) return;
    tokenSet.add(clean);
    if (includePrefixes && clean.length >= 3) {
      const maxPref = Math.min(clean.length - 1, 8);
      for (let len = 2; len <= maxPref; len++) {
        tokenSet.add(clean.slice(0, len));
      }
    }
  };

  const primaryText = [
    service.name.en,
    service.name.mr,
    service.slug,
    service.categoryId,
    ...(service.keywords || []),
  ].join(' ');

  for (const part of primaryText.toLowerCase().split(/[\s,;:|]+/)) {
    if (part.trim()) addWordAndPrefixes(part.trim(), true);
  }
  for (const part of primaryText.toLowerCase().split(/[\s,;:|()[\]./\\\-_]+/)) {
    if (part.trim()) addWordAndPrefixes(part.trim(), true);
  }

  const secondaryText = [
    service.summary.en,
    service.summary.mr,
    ...(service.documentsRequired || []).flatMap((d) => [d.en, d.mr]),
  ].join(' ');

  for (const part of secondaryText.toLowerCase().split(/[\s,;:|()[\]./\\\-_]+/)) {
    if (tokenSet.size >= 80) break;
    if (part.trim().length >= 3) {
      addWordAndPrefixes(part.trim(), false);
    }
  }

  return Array.from(tokenSet).slice(0, 80);
}

export async function logAdminActivity(
  action: string,
  summary: string,
  targetId?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) return;

  const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `activity_logs/${id}`;
  try {
    await setDoc(doc(db, 'activity_logs', id), {
      action: action.slice(0, 60),
      summary: summary.slice(0, 500),
      adminEmail: user.email.trim().toLowerCase().slice(0, 180),
      adminUid: user.uid.slice(0, 128),
      ...(targetId ? {targetId: targetId.slice(0, 128)} : {}),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncEightCategoryCatalog(): Promise<{
  categoriesAdded: number;
  servicesMigrated: number;
  servicesAdded: number;
}> {
  let categoriesAdded = 0;
  let servicesMigrated = 0;
  let servicesAdded = 0;

  try {
    const [catSnap, svcSnap] = await Promise.all([
      getDocs(collection(db, 'categories')),
      getDocs(collection(db, 'services')),
    ]);

    const existingCatIds = new Set(catSnap.docs.map((d) => d.id));
    const existingSvcMap = new Map(
      svcSnap.docs.map((d) => [d.id, d.data() as ServiceItem])
    );

    const batch = writeBatch(db);

    // 1. Ensure all 8 canonical categories exist without overwriting admin customizations
    for (let idx = 0; idx < SERVICE_CATEGORIES.length; idx++) {
      const cat = SERVICE_CATEGORIES[idx];
      const catId = sanitizeDocId('cat', cat.id);
      if (!existingCatIds.has(catId)) {
        batch.set(doc(db, 'categories', catId), {
          id: catId,
          number: cat.number,
          name: cat.name,
          shortDesc: cat.shortDesc,
          image: typeof cat.image === 'string' && cat.image.length <= 150000 ? cat.image : '',
          imageAlt: cat.imageAlt,
          active: true,
          order: idx + 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        categoriesAdded += 1;
      } else {
        // Keep order consistent across the 8 canonical categories
        batch.update(doc(db, 'categories', catId), {
          number: cat.number,
          order: idx + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // 2. Archive legacy 'government-online' category if it exists
    if (existingCatIds.has('government-online')) {
      batch.update(doc(db, 'categories', 'government-online'), {
        active: false,
        order: 99,
        updatedAt: serverTimestamp(),
      });
    }

    // 3. Remap any service pointing to 'government-online' non-destructively
    for (const docSnap of svcSnap.docs) {
      const svc = docSnap.data() as ServiceItem;
      if (svc.categoryId === 'government-online') {
        const mappedCat = LEGACY_SERVICE_CATEGORY_MAP[svc.id] ?? 'government-services';
        const nextSvc = {...svc, categoryId: mappedCat};
        batch.update(docSnap.ref, {
          categoryId: mappedCat,
          searchTokens: buildServiceSearchTokens(nextSvc),
          updatedAt: serverTimestamp(),
        });
        servicesMigrated += 1;
      }
    }

    // 4. Add any missing starter services (e.g. online-forms, other-services)
    for (const svc of SERVICES) {
      const svcId = sanitizeDocId('svc', svc.id);
      if (!existingSvcMap.has(svcId)) {
        batch.set(doc(db, 'services', svcId), {
          id: svcId,
          slug: sanitizeSlug(svc.slug),
          categoryId: sanitizeDocId('cat', svc.categoryId),
          name: svc.name,
          summary: svc.summary,
          details: svc.details,
          processingInstructions: svc.processingInstructions ?? {mr: '', en: ''},
          documentsRequired: svc.documentsRequired,
          keywords: svc.keywords,
          searchTokens: buildServiceSearchTokens(svc),
          imageUrl: '',
          featured: Boolean(svc.featured),
          active: true,
          availabilityStatus: 'available',
          priceMode: 'unset',
          priceAmount: 0,
          priceLabel: '',
          requiresOfficialAuthorization: Boolean(svc.requiresOfficialAuthorization),
          ...(svc.authorizationNote ? {authorizationNote: svc.authorizationNote} : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        servicesAdded += 1;
      }
    }

    if (categoriesAdded > 0 || servicesMigrated > 0 || servicesAdded > 0) {
      await batch.commit();
      await logAdminActivity(
        'catalog-8-sync',
        `Synced 8-category catalog (+${categoriesAdded} categories, ${servicesMigrated} migrated, +${servicesAdded} services)`
      );
    }

    return {categoriesAdded, servicesMigrated, servicesAdded};
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function seedInitialFirestoreData(): Promise<{seeded: boolean}> {
  const markerRef = doc(db, 'siteConfig', 'business');
  try {
    const existing = await getDoc(markerRef);
    const existingServicesSnap = await getDocs(collection(db, 'services'));
    if (existing.exists() && !existingServicesSnap.empty) {
      const existingCatsSnap = await getDocs(collection(db, 'categories'));
      const catIds = new Set(existingCatsSnap.docs.map((d) => d.id));
      if (!catIds.has('online-forms') || !catIds.has('certificate-services') || !catIds.has('other-services')) {
        await syncEightCategoryCatalog();
      }
      return {seeded: false};
    }

    const batch = writeBatch(db);

    if (!existing.exists()) {
      batch.set(markerRef, {
        ...DEFAULT_BUSINESS_CONFIG,
        updatedAt: serverTimestamp(),
      });
    }

    const contentRef = doc(db, 'siteConfig', 'content');
    const contentSnap = await getDoc(contentRef);
    if (!contentSnap.exists()) {
      batch.set(contentRef, {
        ...DEFAULT_WEBSITE_CONTENT,
        updatedAt: serverTimestamp(),
      });
    }

    const aiRef = doc(db, 'siteConfig', 'ai');
    const aiSnap = await getDoc(aiRef);
    if (!aiSnap.exists()) {
      batch.set(aiRef, {
        ...DEFAULT_AI_SETTINGS,
        updatedAt: serverTimestamp(),
      });
    }

    const seoRef = doc(db, 'siteConfig', 'seo');
    const seoSnap = await getDoc(seoRef);
    if (!seoSnap.exists()) {
      batch.set(seoRef, {
        ...DEFAULT_SEO_CONFIG,
        updatedAt: serverTimestamp(),
      });
    }

    const catSnap = await getDocs(collection(db, 'categories'));
    if (catSnap.empty) {
      SERVICE_CATEGORIES.forEach((cat, idx) => {
        const catId = sanitizeDocId('cat', cat.id);
        batch.set(doc(db, 'categories', catId), {
          id: catId,
          number: cat.number,
          name: cat.name,
          shortDesc: cat.shortDesc,
          image: typeof cat.image === 'string' && cat.image.length <= 150000 ? cat.image : '',
          imageAlt: cat.imageAlt,
          active: true,
          order: idx + 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

    if (existingServicesSnap.empty) {
      SERVICES.forEach((svc) => {
        const svcId = sanitizeDocId('svc', svc.id);
        batch.set(doc(db, 'services', svcId), {
          id: svcId,
          slug: sanitizeSlug(svc.slug),
          categoryId: sanitizeDocId('cat', svc.categoryId),
          name: svc.name,
          summary: svc.summary,
          details: svc.details,
          processingInstructions: svc.processingInstructions ?? {mr: '', en: ''},
          documentsRequired: svc.documentsRequired,
          keywords: svc.keywords,
          searchTokens: buildServiceSearchTokens(svc),
          imageUrl: '',
          featured: Boolean(svc.featured),
          active: true,
          availabilityStatus: 'available',
          priceMode: 'unset',
          priceAmount: 0,
          priceLabel: '',
          requiresOfficialAuthorization: Boolean(svc.requiresOfficialAuthorization),
          ...(svc.authorizationNote ? {authorizationNote: svc.authorizationNote} : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    } else {
      // Backfill searchTokens for existing service documents missing Firestore search index tokens
      existingServicesSnap.docs.forEach((docSnap) => {
        const data = docSnap.data() as ServiceItem;
        if (!Array.isArray(data.searchTokens) || data.searchTokens.length === 0) {
          batch.update(docSnap.ref, {
            searchTokens: buildServiceSearchTokens(data),
            updatedAt: serverTimestamp(),
          });
        }
      });
    }

    await batch.commit();
    await logAdminActivity('seed-database', 'Initialized Firestore catalog and site config');
    return {seeded: true};
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/business');
  }
}

// Category CRUD
export async function saveCategory(
  category: Omit<ServiceCategory, 'id'> & {id?: string},
  isNew: boolean
): Promise<string> {
  const id = isNew
    ? sanitizeDocId('cat', category.name.en || `cat-${Date.now()}`)
    : sanitizeDocId('cat', category.id);
  const path = `categories/${id}`;
  try {
    const refDoc = doc(db, 'categories', id);
    const payload = {
      id,
      number: (category.number || '01').slice(0, 10),
      name: {
        mr: category.name.mr.slice(0, 160),
        en: category.name.en.slice(0, 160),
      },
      shortDesc: {
        mr: category.shortDesc.mr.slice(0, 400),
        en: category.shortDesc.en.slice(0, 400),
      },
      image: (category.image || '').slice(0, 150000),
      imageAlt: {
        mr: (category.imageAlt?.mr || category.name.mr).slice(0, 250),
        en: (category.imageAlt?.en || category.name.en).slice(0, 250),
      },
      active: category.active !== false,
      order: Number.isFinite(category.order) ? Number(category.order) : 1,
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
      await logAdminActivity('category-created', `Created category "${category.name.en}"`, id);
    } else {
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
      } else {
        await setDoc(refDoc, {...payload, createdAt: snap.data().createdAt});
      }
      await logAdminActivity('category-updated', `Updated category "${category.name.en}"`, id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
    await logAdminActivity('category-deleted', `Deleted category ${categoryId}`, categoryId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Service CRUD
export async function saveService(
  service: Omit<ServiceItem, 'id'> & {id?: string},
  isNew: boolean,
  options?: {skipAuditLog?: boolean}
): Promise<string> {
  const id = isNew
    ? sanitizeDocId('svc', service.slug || service.name.en || `svc-${Date.now()}`)
    : sanitizeDocId('svc', service.id);
  const path = `services/${id}`;

  try {
    const refDoc = doc(db, 'services', id);
    const payload = {
      id,
      slug: sanitizeSlug(service.slug || service.name.en || id),
      categoryId: sanitizeDocId('cat', service.categoryId),
      name: {
        mr: service.name.mr.slice(0, 180),
        en: service.name.en.slice(0, 180),
      },
      summary: {
        mr: service.summary.mr.slice(0, 400),
        en: service.summary.en.slice(0, 400),
      },
      details: {
        mr: service.details.mr.slice(0, 2500),
        en: service.details.en.slice(0, 2500),
      },
      processingInstructions: {
        mr: (service.processingInstructions?.mr || '').slice(0, 2000),
        en: (service.processingInstructions?.en || '').slice(0, 2000),
      },
      documentsRequired: (service.documentsRequired || []).slice(0, 20).map((d) => ({
        mr: d.mr.slice(0, 250),
        en: d.en.slice(0, 250),
      })),
      keywords: (service.keywords || [])
        .map((k) => k.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, 25),
      searchTokens: buildServiceSearchTokens(service),
      imageUrl: (service.imageUrl || '').slice(0, 150000),
      featured: Boolean(service.featured),
      active: service.active !== false,
      availabilityStatus: service.availabilityStatus ?? 'available',
      priceMode: service.priceMode ?? 'unset',
      priceAmount: Number.isFinite(service.priceAmount) ? Number(service.priceAmount) : 0,
      priceLabel: (service.priceLabel || '').slice(0, 120),
      requiresOfficialAuthorization: Boolean(service.requiresOfficialAuthorization),
      ...(service.authorizationNote
        ? {
            authorizationNote: {
              mr: service.authorizationNote.mr.slice(0, 400),
              en: service.authorizationNote.en.slice(0, 400),
            },
          }
        : {}),
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
      if (!options?.skipAuditLog) {
        await logAdminActivity('service-created', `Created service "${service.name.en}"`, id);
      }
    } else {
      const snap = await getDoc(refDoc);
      const createdAt = snap.exists() ? snap.data().createdAt : serverTimestamp();
      await setDoc(refDoc, {...payload, createdAt});
      if (!options?.skipAuditLog) {
        await logAdminActivity('service-updated', `Updated service "${service.name.en}"`, id);
      }
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteService(serviceId: string, serviceName?: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
    await logAdminActivity(
      'service-deleted',
      `Deleted service ${serviceName || serviceId}`,
      serviceId
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateServiceStatus(
  service: ServiceItem,
  status: ServiceAvailabilityStatus
): Promise<void> {
  await saveService({...service, availabilityStatus: status}, false, {skipAuditLog: true});
  await logAdminActivity(
    'status-changed',
    `Changed "${service.name.en}" status to ${status}`,
    service.id
  );
}

export async function updateServicePrice(
  service: ServiceItem,
  priceMode: ServiceItem['priceMode'],
  priceAmount: number,
  priceLabel: string
): Promise<void> {
  await saveService(
    {
      ...service,
      priceMode: priceMode ?? 'unset',
      priceAmount,
      priceLabel,
    },
    false,
    {skipAuditLog: true}
  );
  await logAdminActivity(
    'price-changed',
    `Updated pricing for "${service.name.en}" (${priceMode}${priceAmount ? `: ₹${priceAmount}` : ''})`,
    service.id
  );
}

// Public Full-Text Service Search via Firestore Query Filtering
export async function searchActiveServicesInFirestore(
  searchText: string,
  categoryId = 'all'
): Promise<{items: ServiceItem[]; source: 'firestore' | 'unseeded'}> {
  const qLower = searchText.trim().toLowerCase();
  const queryTerms = extractQueryTerms(searchText);
  const path = 'services';

  try {
    let rawDocs: ServiceItem[] = [];

    if (queryTerms.length > 0) {
      try {
        const constraints: QueryConstraint[] = [
          where('active', '==', true),
          where('searchTokens', 'array-contains-any', queryTerms),
        ];
        const snap = await getDocs(query(collection(db, 'services'), ...constraints));
        rawDocs = snap.docs.map((d) => d.data() as ServiceItem);

        // Also check legacy keywords array if searchTokens query yielded nothing
        if (rawDocs.length === 0) {
          const kwSnap = await getDocs(
            query(
              collection(db, 'services'),
              where('active', '==', true),
              where('keywords', 'array-contains-any', queryTerms)
            )
          );
          rawDocs = kwSnap.docs.map((d) => d.data() as ServiceItem);
        }
      } catch (innerErr) {
        const msg = innerErr instanceof Error ? innerErr.message : String(innerErr);
        // Only fall back on missing composite index; always surface permission/network errors via handleFirestoreError
        if (msg.includes('failed-precondition') || msg.includes('requires an index')) {
          const allActiveSnap = await getDocs(
            query(collection(db, 'services'), where('active', '==', true))
          );
          rawDocs = allActiveSnap.docs.map((d) => d.data() as ServiceItem);
        } else {
          throw innerErr;
        }
      }
    }

    // If Firestore services collection has not been seeded yet, verify whether any active docs exist
    if (rawDocs.length === 0) {
      const checkActiveSnap = await getDocs(
        query(collection(db, 'services'), where('active', '==', true))
      );
      if (checkActiveSnap.empty) {
        return {items: [], source: 'unseeded'};
      }
      // Docs exist in Firestore, so run secondary check against active docs for rare mid-word/phrase matches
      rawDocs = checkActiveSnap.docs.map((d) => d.data() as ServiceItem);
    }

    const filtered = rawDocs
      .filter((svc) => {
        if (svc.active === false) return false;
        if (categoryId !== 'all' && svc.categoryId !== categoryId) return false;
        if (!qLower) return true;
        const haystack = [
          svc.name.en,
          svc.name.mr,
          svc.summary.en,
          svc.summary.mr,
          svc.details.en,
          svc.details.mr,
          svc.slug,
          ...(svc.keywords || []),
          ...(svc.documentsRequired || []).flatMap((d) => [d.en, d.mr]),
        ]
          .join(' ')
          .toLowerCase();

        if (haystack.includes(qLower)) return true;
        return queryTerms.every((term) => haystack.includes(term));
      })
      .sort((a, b) => {
        const aNameMatch =
          a.name.en.toLowerCase().includes(qLower) || a.name.mr.toLowerCase().includes(qLower);
        const bNameMatch =
          b.name.en.toLowerCase().includes(qLower) || b.name.mr.toLowerCase().includes(qLower);
        if (aNameMatch !== bNameMatch) return aNameMatch ? -1 : 1;
        return a.name.en.localeCompare(b.name.en);
      });

    return {items: filtered, source: 'firestore'};
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Dynamic Form Builder CRUD
export async function saveDynamicForm(
  form: Omit<DynamicForm, 'id'> & {id?: string},
  isNew: boolean
): Promise<string> {
  const id = isNew
    ? sanitizeDocId('form', form.title.en || `form-${Date.now()}`)
    : sanitizeDocId('form', form.id);
  const path = `forms/${id}`;
  try {
    const refDoc = doc(db, 'forms', id);
    const payload = {
      id,
      title: {
        mr: form.title.mr.slice(0, 180),
        en: form.title.en.slice(0, 180),
      },
      description: {
        mr: form.description.mr.slice(0, 800),
        en: form.description.en.slice(0, 800),
      },
      active: form.active !== false,
      linkedServiceId: (form.linkedServiceId || '').slice(0, 100),
      fields: (form.fields || []).slice(0, 30).map((f, idx) => ({
        id: sanitizeDocId('fld', f.id || `field-${idx + 1}`),
        label: {
          mr: f.label.mr.slice(0, 140),
          en: f.label.en.slice(0, 140),
        },
        type: f.type,
        required: Boolean(f.required),
        options: (f.options || []).map((o) => o.trim().slice(0, 80)).filter(Boolean).slice(0, 20),
        order: idx + 1,
      })),
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
      await logAdminActivity('form-created', `Created dynamic form "${form.title.en}"`, id);
    } else {
      const snap = await getDoc(refDoc);
      const createdAt = snap.exists() ? snap.data().createdAt : serverTimestamp();
      await setDoc(refDoc, {...payload, createdAt});
      await logAdminActivity('form-updated', `Updated dynamic form "${form.title.en}"`, id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteDynamicForm(formId: string, title?: string): Promise<void> {
  const path = `forms/${formId}`;
  try {
    await deleteDoc(doc(db, 'forms', formId));
    await logAdminActivity('form-deleted', `Deleted form "${title || formId}"`, formId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Public Dynamic Form Submission
export async function submitDynamicForm(input: {
  formId: string;
  formTitle: string;
  customerName: string;
  customerPhone: string;
  responses: FormSubmissionResponseItem[];
}): Promise<string> {
  const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `formSubmissions/${id}`;
  try {
    await setDoc(doc(db, 'formSubmissions', id), {
      id,
      formId: sanitizeDocId('form', input.formId),
      formTitle: input.formTitle.slice(0, 200),
      customerName: input.customerName.trim().slice(0, 120),
      customerPhone: input.customerPhone.trim().slice(0, 25),
      responses: input.responses.slice(0, 30),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFormSubmissionStatus(
  submissionId: string,
  status: EnquiryStatus
): Promise<void> {
  const path = `formSubmissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'formSubmissions', submissionId), {
      status,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'form-submission-updated',
      `Marked form submission ${submissionId} as ${status}`,
      submissionId
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Enquiries & Tracking
export async function submitPublicEnquiry(input: {
  name: string;
  phone: string;
  village: string;
  serviceName: string;
  message: string;
}): Promise<{id: string; referenceNumber: string}> {
  const suffix = `${Date.now().toString().slice(-6)}`;
  const referenceNumber = `ENQ-${suffix}`;
  const id = `enq-${suffix}-${Math.random().toString(36).slice(2, 5)}`;
  const path = `enquiries/${id}`;

  try {
    await setDoc(doc(db, 'enquiries', id), {
      id,
      referenceNumber,
      name: input.name.trim().slice(0, 120),
      phone: input.phone.trim().slice(0, 25),
      village: input.village.trim().slice(0, 120),
      serviceName: input.serviceName.trim().slice(0, 160),
      message: input.message.trim().slice(0, 2000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Also create a non-PII public lookup document in serviceTracking
    const trackingId = referenceNumber;
    const maskedName = input.name.trim().split(' ')[0] || 'Client';
    await setDoc(doc(db, 'serviceTracking', trackingId), {
      referenceNumber,
      applicantLabel: maskedName.slice(0, 120),
      serviceName: {
        mr: input.serviceName.trim().slice(0, 180),
        en: input.serviceName.trim().slice(0, 180),
      },
      stage: 'received',
      remarks: {
        mr: 'आपली ऑनलाइन चौकशी प्राप्त झाली आहे. कागदपत्र तपासणीसाठी केंद्रावर संपर्क साधा.',
        en: 'Enquiry received. Visit or contact the center desk with required documents.',
      },
      updatedAt: serverTimestamp(),
    });

    return {id, referenceNumber};
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'enquiry-updated',
      `Updated enquiry ${enquiryId} status to ${status}`,
      enquiryId
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiry(enquiryId: string): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
    await logAdminActivity('enquiry-deleted', `Deleted enquiry ${enquiryId}`, enquiryId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertServiceTracking(input: {
  referenceNumber: string;
  applicantLabel: string;
  serviceName: {mr: string; en: string};
  stage: ServiceStatusStage;
  remarks: {mr: string; en: string};
}): Promise<void> {
  const refNum = input.referenceNumber
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .slice(0, 40);
  const path = `serviceTracking/${refNum}`;
  try {
    await setDoc(doc(db, 'serviceTracking', refNum), {
      referenceNumber: refNum,
      applicantLabel: input.applicantLabel.trim().slice(0, 120),
      serviceName: {
        mr: input.serviceName.mr.slice(0, 180),
        en: input.serviceName.en.slice(0, 180),
      },
      stage: input.stage,
      remarks: {
        mr: input.remarks.mr.slice(0, 500),
        en: input.remarks.en.slice(0, 500),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchServiceTrackingByRef(referenceNumber: string) {
  const refNum = referenceNumber.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (refNum.length < 3) return null;
  const path = `serviceTracking/${refNum}`;
  try {
    const snap = await getDoc(doc(db, 'serviceTracking', refNum));
    if (!snap.exists()) return null;
    return snap.data();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Business & Website Content Settings
export async function saveBusinessConfigToFirestore(
  config: BusinessConfig
): Promise<void> {
  const path = 'siteConfig/business';
  try {
    await setDoc(doc(db, 'siteConfig', 'business'), {
      marathiName: config.marathiName.slice(0, 160),
      englishName: config.englishName.slice(0, 160),
      description: {
        mr: (config.description?.mr || '').slice(0, 1000),
        en: (config.description?.en || '').slice(0, 1000),
      },
      address: {
        mr: config.address.mr.slice(0, 400),
        en: config.address.en.slice(0, 400),
      },
      phone: config.phone.slice(0, 40),
      whatsappNumber: config.whatsappNumber.slice(0, 40),
      email: config.email.slice(0, 160),
      logoUrl: (config.logoUrl || '').slice(0, 150000),
      shopImages: (config.shopImages || []).slice(0, 10),
      googleMapsLink: (config.googleMapsLink || '').slice(0, 1000),
      aadhaarAuthorized: Boolean(config.aadhaarAuthorized),
      openingHoursPlaceholderNote: config.openingHoursPlaceholderNote,
      openingHours: config.openingHours.slice(0, 10),
      holidayNotice: {
        enabled: Boolean(config.holidayNotice?.enabled),
        message: {
          mr: (config.holidayNotice?.message?.mr || '').slice(0, 300),
          en: (config.holidayNotice?.message?.en || '').slice(0, 300),
        },
        dateLabel: (config.holidayNotice?.dateLabel || '').slice(0, 80),
      },
      mapLocation: config.mapLocation,
      socialLinks: config.socialLinks,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'business-updated',
      'Updated business contact, hours, or location information',
      'business'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveWebsiteContentToFirestore(
  content: WebsiteContentConfig
): Promise<void> {
  const path = 'siteConfig/content';
  try {
    await setDoc(doc(db, 'siteConfig', 'content'), {
      heroTitle: {
        mr: content.heroTitle.mr.slice(0, 250),
        en: content.heroTitle.en.slice(0, 250),
      },
      heroSubtitle: {
        mr: content.heroSubtitle.mr.slice(0, 800),
        en: content.heroSubtitle.en.slice(0, 800),
      },
      heroBannerUrl: (content.heroBannerUrl || '').slice(0, 150000),
      aboutTitle: {
        mr: content.aboutTitle.mr.slice(0, 250),
        en: content.aboutTitle.en.slice(0, 250),
      },
      aboutSubtitle: {
        mr: content.aboutSubtitle.mr.slice(0, 1200),
        en: content.aboutSubtitle.en.slice(0, 1200),
      },
      servicesSectionTitle: {
        mr: content.servicesSectionTitle.mr.slice(0, 250),
        en: content.servicesSectionTitle.en.slice(0, 250),
      },
      servicesSectionSubtitle: {
        mr: content.servicesSectionSubtitle.mr.slice(0, 600),
        en: content.servicesSectionSubtitle.en.slice(0, 600),
      },
      contactSectionTitle: {
        mr: content.contactSectionTitle.mr.slice(0, 250),
        en: content.contactSectionTitle.en.slice(0, 250),
      },
      contactSectionSubtitle: {
        mr: content.contactSectionSubtitle.mr.slice(0, 600),
        en: content.contactSectionSubtitle.en.slice(0, 600),
      },
      footerTagline: {
        mr: content.footerTagline.mr.slice(0, 500),
        en: content.footerTagline.en.slice(0, 500),
      },
      footerDisclaimer: {
        mr: content.footerDisclaimer.mr.slice(0, 600),
        en: content.footerDisclaimer.en.slice(0, 600),
      },
      announcement: content.announcement,
      promotionalBanner: content.promotionalBanner,
      notices: (content.notices || []).slice(0, 15).map((item, idx) => ({
        id: sanitizeDocId('ntc', item.id || `notice-${idx + 1}`),
        type:
          item.type === 'availability' ||
          item.type === 'holiday' ||
          item.type === 'important-date'
            ? item.type
            : 'announcement',
        title: {
          mr: (item.title?.mr || '').slice(0, 200),
          en: (item.title?.en || '').slice(0, 200),
        },
        message: {
          mr: (item.message?.mr || '').slice(0, 500),
          en: (item.message?.en || '').slice(0, 500),
        },
        verifiedDate: (item.verifiedDate || '').slice(0, 80),
        active: item.active !== false,
      })),
      faqItems: content.faqItems.slice(0, 30),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('content-updated', 'Updated website copy, banners, or FAQs', 'content');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAiConfigToFirestore(config: AiSettingsConfig): Promise<void> {
  const path = 'siteConfig/ai';
  try {
    const adminDailyLimit = Math.max(
      1,
      Math.min(5000, Math.round(Number(config.adminDailyLimit) || 120))
    );
    const publicDailyLimit = Math.max(
      1,
      Math.min(5000, Math.round(Number(config.publicDailyLimit) || 200))
    );
    const model =
      config.model === 'gemini-3.1-flash-lite'
        ? 'gemini-3.1-flash-lite'
        : 'gemini-4-hydrogen';

    await setDoc(doc(db, 'siteConfig', 'ai'), {
      enabled: Boolean(config.enabled),
      publicChatbotEnabled: Boolean(config.publicChatbotEnabled),
      model,
      adminDailyLimit,
      publicDailyLimit,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'ai-config-updated',
      `Updated Gemini AI settings (enabled=${Boolean(config.enabled)}, publicChat=${Boolean(config.publicChatbotEnabled)}, model=${model})`,
      'ai'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSeoConfigToFirestore(seo: SeoMetaConfig): Promise<void> {
  const path = 'siteConfig/seo';
  const cleanPage = (page: SeoMetaConfig['pages']['home']) => ({
    title: {
      mr: page.title.mr.trim().slice(0, 200),
      en: page.title.en.trim().slice(0, 200),
    },
    description: {
      mr: page.description.mr.trim().slice(0, 450),
      en: page.description.en.trim().slice(0, 450),
    },
  });

  try {
    await setDoc(doc(db, 'siteConfig', 'seo'), {
      siteName: {
        mr: seo.siteName.mr.trim().slice(0, 160),
        en: seo.siteName.en.trim().slice(0, 160),
      },
      metaKeywords: (seo.metaKeywords || '').trim().slice(0, 600),
      serviceDetailSuffix: {
        mr: seo.serviceDetailSuffix.mr.trim().slice(0, 160),
        en: seo.serviceDetailSuffix.en.trim().slice(0, 160),
      },
      pages: {
        home: cleanPage(seo.pages.home),
        services: cleanPage(seo.pages.services),
        forms: cleanPage(seo.pages.forms),
        contact: cleanPage(seo.pages.contact),
      },
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'seo-updated',
      'Updated dynamic SEO page titles, meta descriptions, and local keywords',
      'seo'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Newsletter
export async function subscribeNewsletter(email: string, language: Language): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const id = `sub-${normalized.replace(/[^a-z0-9]/g, '-').slice(0, 80)}-${Date.now()
    .toString()
    .slice(-4)}`;
  const path = `newsletterSubscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletterSubscribers', id), {
      email: normalized.slice(0, 180),
      language,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteNewsletterSubscriber(id: string): Promise<void> {
  const path = `newsletterSubscribers/${id}`;
  try {
    await deleteDoc(doc(db, 'newsletterSubscribers', id));
    await logAdminActivity('newsletter-deleted', `Removed subscriber ${id}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Testimonials CRUD
export async function saveTestimonial(
  input: Omit<TestimonialRecord, 'id' | 'createdAt' | 'updatedAt'> & {id?: string},
  isNew: boolean
): Promise<string> {
  const id = isNew
    ? sanitizeDocId('tst', `${input.customerName}-${Date.now()}`)
    : sanitizeDocId('tst', input.id);
  const path = `testimonials/${id}`;

  const clampedRating = Math.max(1, Math.min(5, Math.round(Number(input.rating) || 5)));
  const cleanName = input.customerName.trim().slice(0, 120);
  const cleanFeedback = input.feedback.trim().slice(0, 1500);

  try {
    const refDoc = doc(db, 'testimonials', id);
    const payload = {
      id,
      customerName: cleanName,
      feedback: cleanFeedback,
      rating: clampedRating,
      areaId:
        input.areaId === 'kothara' || input.areaId === 'bhokarad'
          ? input.areaId
          : ('bhokardan' as const),
      role: (input.role || '').trim().slice(0, 100),
      location: (input.location || '').trim().slice(0, 160),
      serviceUsed: (input.serviceUsed || '').trim().slice(0, 160),
      active: input.active !== false,
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
      await logAdminActivity(
        'testimonial-created',
        `Added customer testimonial by "${cleanName}" (${clampedRating}/5)`,
        id
      );
    } else {
      const snap = await getDoc(refDoc);
      const createdAt = snap.exists() ? snap.data().createdAt : serverTimestamp();
      await setDoc(refDoc, {...payload, createdAt});
      await logAdminActivity(
        'testimonial-updated',
        `Updated customer testimonial by "${cleanName}" (${clampedRating}/5)`,
        id
      );
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteTestimonial(
  testimonialId: string,
  customerName?: string
): Promise<void> {
  const path = `testimonials/${testimonialId}`;
  try {
    await deleteDoc(doc(db, 'testimonials', testimonialId));
    await logAdminActivity(
      'testimonial-deleted',
      `Deleted testimonial by ${customerName || testimonialId}`,
      testimonialId
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Validated Image / File Upload Helper (Firebase Storage with safe inline fallback for small admin images)
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_DOC_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

export async function uploadValidatedAsset(
  file: File,
  folder: 'services' | 'branding' | 'submissions'
): Promise<string> {
  const allowed = folder === 'submissions' ? ALLOWED_DOC_TYPES : ALLOWED_IMAGE_TYPES;
  if (!allowed.includes(file.type)) {
    throw new Error(
      folder === 'submissions'
        ? 'Only JPG, PNG, WebP images or PDF documents are allowed.'
        : 'Only JPG, PNG, or WebP images are allowed.'
    );
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File size must be 3 MB or less.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);

  try {
    await uploadBytes(storageRef, file, {contentType: file.type});
    return await getDownloadURL(storageRef);
  } catch {
    // Fallback for small images (<100KB) if Firebase Storage bucket rules are not yet initialized
    if (file.type.startsWith('image/') && file.size <= 100 * 1024) {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
    }
    throw new Error(
      'File upload via Firebase Storage could not complete. Ensure Firebase Storage is enabled in your Firebase Console.'
    );
  }
}
