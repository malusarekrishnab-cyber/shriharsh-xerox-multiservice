import {SERVICE_CATEGORIES} from '../data/services';
import {
  Language,
  ServiceAvailabilityStatus,
  ServiceItem,
} from '../types';

export function formatServicePrice(
  service: ServiceItem,
  language: Language
): string | null {
  const mode = service.priceMode ?? 'unset';
  if (mode === 'unset') return null;

  const amount = Number.isFinite(service.priceAmount) ? Number(service.priceAmount) : 0;

  switch (mode) {
    case 'free':
      return language === 'mr' ? 'मोफत (Free)' : 'Free';
    case 'contact':
      return language === 'mr' ? 'किमतीसाठी संपर्क साधा' : 'Contact for Price';
    case 'fixed':
      return amount > 0
        ? language === 'mr'
          ? `निश्चित दर: ₹${amount}`
          : `Fixed Price: ₹${amount}`
        : service.priceLabel?.trim() || (language === 'mr' ? 'निश्चित दर' : 'Fixed Price');
    case 'starting':
      return amount > 0
        ? language === 'mr'
          ? `₹${amount} पासून सुरू`
          : `Starting From ₹${amount}`
        : service.priceLabel?.trim() || (language === 'mr' ? 'सुरुवातीचा दर' : 'Starting From');
    case 'custom':
      return service.priceLabel?.trim() || (amount > 0 ? `₹${amount}` : null);
    default:
      return null;
  }
}

export function getAvailabilityStatusMeta(
  status: ServiceAvailabilityStatus | undefined,
  language: Language
): {
  status: ServiceAvailabilityStatus;
  label: string;
  dotClass: string;
  textClass: string;
  bgClass: string;
} {
  const resolved: ServiceAvailabilityStatus = status ?? 'available';
  switch (resolved) {
    case 'available':
      return {
        status: 'available',
        label: language === 'mr' ? 'उपलब्ध (Available)' : 'Available',
        dotClass: 'bg-[#16A34A]',
        textClass: 'text-[#15803D]',
        bgClass: 'bg-emerald-50 border-emerald-200',
      };
    case 'unavailable':
      return {
        status: 'unavailable',
        label: language === 'mr' ? 'सध्या अनुपलब्ध' : 'Unavailable',
        dotClass: 'bg-red-600',
        textClass: 'text-red-800',
        bgClass: 'bg-red-50 border-red-200',
      };
    case 'temporarily-closed':
      return {
        status: 'temporarily-closed',
        label: language === 'mr' ? 'तात्पुरते बंद' : 'Temporarily Closed',
        dotClass: 'bg-amber-600',
        textClass: 'text-amber-900',
        bgClass: 'bg-amber-50 border-amber-200',
      };
    case 'coming-soon':
      return {
        status: 'coming-soon',
        label: language === 'mr' ? 'लवकरच येत आहे' : 'Coming Soon',
        dotClass: 'bg-[#1769AA]',
        textClass: 'text-[#12304A]',
        bgClass: 'bg-blue-50 border-blue-200',
      };
    case 'on-hold':
      return {
        status: 'on-hold',
        label: language === 'mr' ? 'प्रतीक्षेत (On Hold)' : 'On Hold',
        dotClass: 'bg-slate-500',
        textClass: 'text-slate-700',
        bgClass: 'bg-slate-100 border-slate-300',
      };
  }
}

export function resolveCategoryImage(
  categoryId: string,
  firestoreImage?: string
): string {
  if (firestoreImage && firestoreImage.trim().length > 0) {
    return firestoreImage;
  }
  const fallback = SERVICE_CATEGORIES.find((c) => c.id === categoryId);
  return fallback?.image || '';
}
