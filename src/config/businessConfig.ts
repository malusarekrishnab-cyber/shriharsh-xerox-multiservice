import {BusinessConfig} from '../types';

/**
 * Editable Business Configuration for Shriharsh Xerox & Multi Services.
 * Leave phone, whatsappNumber, email, socialLinks, or coordinates blank until
 * the shop owner enters verified details. Do not use placeholder fake numbers.
 */
export const DEFAULT_BUSINESS_CONFIG: BusinessConfig = {
  marathiName: 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस',
  englishName: 'Shriharsh Xerox & Multi Services',
  description: {
    mr: 'भोकरद, कोठारा, ता. भोकरदन, जि. जालना येथील नागरिक, विद्यार्थी व शेतकऱ्यांसाठी झेरॉक्स, प्रिंटिंग, ऑनलाइन फॉर्म व ७/१२ सेवा केंद्र.',
    en: 'Digital citizen service, Xerox, printing, online applications, agriculture portal, and 7/12 land record center serving Bhokarad, Kothara, Bhokardan, Jalna.',
  },
  address: {
    mr: 'भोकरद, कोठारा, ता. भोकरदन, जि. जालना, महाराष्ट्र, भारत',
    en: 'Bhokarad, Kothara, Taluka Bhokardan, District Jalna, Maharashtra, India',
  },
  phone: '',
  whatsappNumber: '',
  email: '',
  logoUrl: '',
  shopImages: [],
  googleMapsLink: '',
  aadhaarAuthorized: false,
  openingHoursPlaceholderNote: {
    mr: 'दुकानाची अधिकृत वेळ अद्याप सेट केलेली नाही (दुकानदार / अ‍ॅडमिन सेटिंग्जमधून अद्ययावत करा)',
    en: 'Editable placeholder — configure verified daily opening & closing times in Admin Dashboard or Shop Settings.',
  },
  openingHours: [
    {
      day: {mr: 'सोमवार', en: 'Monday'},
      hours: {mr: 'वेळ सेट करा (उदा. ०९:०० – १९:००)', en: 'Configure hours'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
    {
      day: {mr: 'मंगळवार', en: 'Tuesday'},
      hours: {mr: 'वेळ सेट करा (उदा. ०९:०० – १९:००)', en: 'Configure hours'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
    {
      day: {mr: 'बुधवार', en: 'Wednesday'},
      hours: {mr: 'वेळ सेट करा (उदा. ०९:०० – १९:००)', en: 'Configure hours'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
    {
      day: {mr: 'गुरुवार', en: 'Thursday'},
      hours: {mr: 'वेळ सेट करा (उदा. ०९:०० – १९:००)', en: 'Configure hours'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
    {
      day: {mr: 'शुक्रवार', en: 'Friday'},
      hours: {mr: 'वेळ सेट करा (उदा. ०९:०० – १९:००)', en: 'Configure hours'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
    {
      day: {mr: 'शनिवार', en: 'Saturday'},
      hours: {mr: 'वेळ सेट करा (उदा. ०९:०० – १९:००)', en: 'Configure hours'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
    {
      day: {mr: 'रविवार', en: 'Sunday'},
      hours: {mr: 'सुट्टी / उपलब्धतेनुसार (वेळ सेट करा)', en: 'Holiday / By availability'},
      openTime: '',
      closeTime: '',
      isClosed: false,
    },
  ],
  mapLocation: {
    placeQuery: 'Kothara, Bhokardan, Jalna, Maharashtra, India',
    label: {
      mr: 'भोकरद, कोठारा, ता. भोकरदन, जि. जालना',
      en: 'Bhokarad, Kothara, Bhokardan, Jalna',
    },
    lat: null,
    lng: null,
  },
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
  holidayNotice: {
    enabled: false,
    message: {mr: '', en: ''},
    dateLabel: '',
  },
};

export const BUSINESS_CONFIG_STORAGE_KEY = 'shriharsh_business_config_v1';

export function loadBusinessConfig(): BusinessConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_BUSINESS_CONFIG;
  }
  try {
    const raw = window.localStorage.getItem(BUSINESS_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_BUSINESS_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BusinessConfig>;
    return {
      ...DEFAULT_BUSINESS_CONFIG,
      ...parsed,
      description: {
        ...DEFAULT_BUSINESS_CONFIG.description!,
        ...(parsed.description ?? {}),
      },
      address: {
        ...DEFAULT_BUSINESS_CONFIG.address,
        ...(parsed.address ?? {}),
      },
      openingHoursPlaceholderNote: {
        ...DEFAULT_BUSINESS_CONFIG.openingHoursPlaceholderNote,
        ...(parsed.openingHoursPlaceholderNote ?? {}),
      },
      openingHours:
        Array.isArray(parsed.openingHours) && parsed.openingHours.length === 7
          ? parsed.openingHours
          : DEFAULT_BUSINESS_CONFIG.openingHours,
      mapLocation: {
        ...DEFAULT_BUSINESS_CONFIG.mapLocation,
        ...(parsed.mapLocation ?? {}),
      },
      socialLinks: {
        ...DEFAULT_BUSINESS_CONFIG.socialLinks,
        ...(parsed.socialLinks ?? {}),
      },
      holidayNotice: {
        enabled: Boolean(parsed.holidayNotice?.enabled),
        message: {
          ...DEFAULT_BUSINESS_CONFIG.holidayNotice!.message,
          ...(parsed.holidayNotice?.message ?? {}),
        },
        dateLabel: parsed.holidayNotice?.dateLabel || '',
      },
    };
  } catch {
    return DEFAULT_BUSINESS_CONFIG;
  }
}

export function sanitizePhoneForHref(raw: string): string {
  return raw.replace(/[^\d+]/g, '');
}

export function sanitizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}
