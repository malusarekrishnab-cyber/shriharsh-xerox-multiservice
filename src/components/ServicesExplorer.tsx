import {ArrowRight, Loader2, MessageCircle, Search, ShieldAlert, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {sanitizeWhatsAppDigits} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {searchActiveServicesInFirestore} from '../services/firestoreService';
import {ServiceCategoryId, ServiceItem} from '../types';
import {
  formatServicePrice,
  getAvailabilityStatusMeta,
  resolveCategoryImage,
} from '../utils/serviceFormatters';
import {SmartImage} from './SmartImage';

interface ServicesExplorerProps {
  initialCategory?: ServiceCategoryId | 'all';
  compactMode?: boolean;
  onSelectServiceForEnquiry?: (serviceName: string) => void;
}

export function ServicesExplorer({
  initialCategory = 'all',
  compactMode = false,
  onSelectServiceForEnquiry,
}: ServicesExplorerProps) {
  const {language, t, copy} = useLanguage();
  const {config} = useBusinessConfig();
  const {categories, services, content, getCategoryByIdLive} = useSiteData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryId | 'all'>(
    initialCategory
  );
  const [firestoreResults, setFirestoreResults] = useState<ServiceItem[] | null>(null);
  const [searchingFirestore, setSearchingFirestore] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);

  // Execute debounced Firestore query filtering when the user searches
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setFirestoreResults(null);
      setSearchingFirestore(false);
      return;
    }

    let cancelled = false;
    setSearchingFirestore(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchActiveServicesInFirestore(trimmed, selectedCategory);
        if (cancelled) return;
        if (res.source === 'firestore') {
          setFirestoreResults(res.items);
        } else {
          setFirestoreResults(null);
        }
      } catch {
        if (!cancelled) {
          setFirestoreResults(null);
        }
      } finally {
        if (!cancelled) {
          setSearchingFirestore(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, selectedCategory]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q && firestoreResults !== null) {
      return firestoreResults;
    }

    return services.filter((service) => {
      if (service.active === false) return false;
      const matchesCategory =
        selectedCategory === 'all' || service.categoryId === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = [
        service.name.mr,
        service.name.en,
        service.summary.mr,
        service.summary.en,
        service.details.mr,
        service.details.en,
        ...(service.keywords || []),
        ...(service.documentsRequired || []).flatMap((d) => [d.mr, d.en]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [services, searchQuery, selectedCategory, firestoreResults]);

  const displayedServices = useMemo(() => {
    if (!compactMode || searchQuery.trim() || selectedCategory !== 'all') {
      return filteredServices;
    }
    const featured = filteredServices.filter((s) => s.featured);
    const base = featured.length >= 4 ? featured : filteredServices;
    return base.slice(0, 6);
  }, [compactMode, searchQuery, selectedCategory, filteredServices]);

  const activeCategoryMeta =
    selectedCategory !== 'all' ? getCategoryByIdLive(selectedCategory) : undefined;

  const handleEnquireClick = (serviceName: string) => {
    if (onSelectServiceForEnquiry) {
      onSelectServiceForEnquiry(serviceName);
      const el = document.getElementById('contact');
      el?.scrollIntoView({behavior: 'smooth'});
      return;
    }
    if (location.pathname === '/') {
      const el = document.getElementById('contact');
      el?.scrollIntoView({behavior: 'smooth'});
      return;
    }
    navigate(`/contact?service=${encodeURIComponent(serviceName)}`);
  };

  return (
    <section
      id="services"
      className="py-14 sm:py-16 bg-white border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Heading + Search Input */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#12304A] headline-balance">
              {t(content.servicesSectionTitle) || copy.search.sectionTitle}
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base leading-relaxed">
              {t(content.servicesSectionSubtitle) || copy.search.sectionSubtitle}
            </p>
          </div>

          <div className="w-full lg:w-[420px] shrink-0 space-y-1.5">
            <div className="relative">
              {searchingFirestore ? (
                <Loader2
                  className="w-5 h-5 text-[#1769AA] animate-spin absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              ) : (
                <Search
                  className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.search.placeholder}
                aria-label={copy.search.placeholder}
                className="w-full pl-11 pr-11 py-3.5 min-h-[48px] text-sm sm:text-base bg-[#F5F8FC] border border-slate-300 rounded-xl text-[#12304A] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1769AA] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={copy.search.clearFilters}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-[#12304A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {searchQuery.trim() && (
              <p className="text-xs text-slate-600 font-medium">
                {searchingFirestore
                  ? language === 'mr'
                    ? 'सेवा शोधत आहे...'
                    : 'Searching services...'
                  : language === 'mr'
                    ? `${filteredServices.length} सेवा सापडल्या`
                    : `${filteredServices.length} matching service${filteredServices.length === 1 ? '' : 's'} found`}
              </p>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Service Categories"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F5F8FC] rounded-xl border border-slate-200"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#1769AA] text-white shadow-2xs'
                : 'text-slate-700 hover:text-[#12304A] hover:bg-white'
            }`}
          >
            {copy.search.allCategories}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3.5 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === category.id
                  ? 'bg-[#1769AA] text-white shadow-2xs'
                  : 'text-slate-700 hover:text-[#12304A] hover:bg-white'
              }`}
            >
              {category.number}. {t(category.name)}
            </button>
          ))}
        </div>

        {/* Active Category Visual Summary Banner */}
        {activeCategoryMeta && (
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 bg-[#F5F8FC] items-stretch shadow-2xs">
            <div className="lg:col-span-4 h-48 lg:h-auto min-h-[190px]">
              <SmartImage
                src={resolveCategoryImage(activeCategoryMeta.id, activeCategoryMeta.image)}
                alt={t(activeCategoryMeta.imageAlt)}
                fallbackTitle={t(activeCategoryMeta.name)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center space-y-2.5">
              <div className="text-xs font-mono font-bold text-[#1769AA]">
                {activeCategoryMeta.number} · {t(activeCategoryMeta.name)}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#12304A]">
                {t(activeCategoryMeta.name)}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {t(activeCategoryMeta.shortDesc)}
              </p>
              {activeCategoryMeta.id === 'aadhaar' && !config.aadhaarAuthorized && (
                <div className="pt-2 flex items-start gap-2 text-xs text-amber-900">
                  <ShieldAlert
                    className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    {language === 'mr'
                      ? 'महत्त्वाची सूचना: आधार मोबाईल नंबर व पत्ता अपडेट सेवा केवळ अधिकृत परवानगी सक्रिय असल्यासच केंद्रावर उपलब्ध असते.'
                      : 'Transparency note: Aadhaar mobile number & address updates are offered strictly only when officially authorized.'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Services Grid */}
        {displayedServices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-10 text-center space-y-3">
            <p className="text-slate-700 font-medium">{copy.search.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#1769AA] bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              {copy.search.clearFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedServices.map((service) => {
              const cat = getCategoryByIdLive(service.categoryId);
              const formattedPrice = formatServicePrice(service, language);
              const statusMeta = getAvailabilityStatusMeta(
                service.availabilityStatus,
                language
              );
              const waMessage = encodeURIComponent(
                language === 'mr'
                  ? `नमस्कार ${config.marathiName}, मला "${t(service.name)}" या सेवेबद्दल चौकशी करायची आहे.`
                  : `Hello ${config.englishName}, I would like information about "${t(service.name)}".`
              );

              return (
                <article
                  key={service.id}
                  className="rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-[#1769AA] hover:shadow-md transition-all p-5 sm:p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    {service.imageUrl && (
                      <div className="h-40 rounded-xl overflow-hidden border border-slate-200 bg-[#F5F8FC]">
                        <SmartImage
                          src={service.imageUrl}
                          alt={t(service.name)}
                          fallbackTitle={t(service.name)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[#1769AA] font-bold">
                          {cat?.number || '--'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-600">
                          {cat ? t(cat.name) : service.categoryId}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.textClass}`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`}
                          aria-hidden="true"
                        />
                        {statusMeta.label}
                      </span>
                    </div>

                    {service.requiresOfficialAuthorization && !config.aadhaarAuthorized && (
                      <p className="text-xs text-amber-800 font-semibold">
                        {copy.search.authorizedOnlyTag}
                      </p>
                    )}

                    <h3 className="font-display text-lg font-bold text-[#12304A] leading-snug">
                      <Link
                        to={`/services/${service.slug}`}
                        className="hover:text-[#1769AA] transition-colors"
                      >
                        {t(service.name)}
                      </Link>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t(service.summary)}
                    </p>

                    {formattedPrice && (
                      <p className="text-sm font-mono font-bold text-[#1769AA] tabular-nums pt-0.5">
                        {formattedPrice}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/services/${service.slug}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <span>{copy.search.viewDetails}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>

                    {waDigits ? (
                      <a
                        href={`https://wa.me/${waDigits}?text=${waMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white bg-[#16A34A] hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{language === 'mr' ? 'WhatsApp' : 'WhatsApp'}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleEnquireClick(t(service.name))}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-[#12304A] bg-[#F5F8FC] border border-slate-300 hover:border-[#1769AA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0 text-[#1769AA]" aria-hidden="true" />
                        <span>{language === 'mr' ? 'चौकशी' : 'Enquire'}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {compactMode && filteredServices.length > displayedServices.length && (
          <div className="pt-2 text-center">
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm sm:text-base font-bold text-[#12304A] bg-[#F59E0B] hover:bg-amber-400 rounded-xl shadow-xs transition-colors whitespace-nowrap"
            >
              <span>
                {language === 'mr'
                  ? `सर्व ${filteredServices.length} सेवा पहा`
                  : `View All ${filteredServices.length} Services`}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
