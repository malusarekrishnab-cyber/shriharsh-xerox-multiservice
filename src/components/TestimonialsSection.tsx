import {Loader2, MessageSquareQuote, Quote, RefreshCw, Star} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {BhokardanAreaId} from '../types';

const DEFAULT_LOCATION_BY_AREA: Record<BhokardanAreaId, {mr: string; en: string}> = {
  kothara: {mr: 'कोठारा, ता. भोकरदन', en: 'Kothara, Taluka Bhokardan'},
  bhokarad: {mr: 'भोकरद, ता. भोकरदन', en: 'Bhokarad, Taluka Bhokardan'},
  bhokardan: {mr: 'भोकरदन, जि. जालना', en: 'Bhokardan, District Jalna'},
};

export function TestimonialsSection() {
  const {language, t} = useLanguage();
  const {testimonials, loadingPublic, firestoreUnavailable, refreshPublicData} =
    useSiteData();
  const [selectedArea, setSelectedArea] = useState<'all' | BhokardanAreaId>('all');
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    if (retrying) return;
    setRetrying(true);
    try {
      await refreshPublicData();
    } finally {
      setRetrying(false);
    }
  };

  const filteredTestimonials = useMemo(() => {
    if (selectedArea === 'all') return testimonials;
    return testimonials.filter((item) => item.areaId === selectedArea);
  }, [testimonials, selectedArea]);

  const averageRating = useMemo(() => {
    if (testimonials.length === 0) return '0.0';
    const sum = testimonials.reduce((acc, item) => acc + (item.rating || 5), 0);
    return (sum / testimonials.length).toFixed(1);
  }, [testimonials]);

  const areaTabs: Array<{id: 'all' | BhokardanAreaId; label: {mr: string; en: string}}> = [
    {id: 'all', label: {mr: 'सर्व भाग', en: 'All Areas'}},
    {id: 'kothara', label: {mr: 'कोठारा', en: 'Kothara'}},
    {id: 'bhokarad', label: {mr: 'भोकरद', en: 'Bhokarad'}},
    {id: 'bhokardan', label: {mr: 'भोकरदन', en: 'Bhokardan'}},
  ];

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-section-heading"
      className="py-16 sm:py-20 bg-white border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Area Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-orange-600">
              {language === 'mr'
                ? 'ग्राहकांचा विश्वास व अनुभव · भोकरदन तालुका'
                : 'Verified Customer Testimonials · Bhokardan'}
            </p>
            <h2
              id="testimonials-section-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 headline-balance"
            >
              {language === 'mr'
                ? 'भोकरद, कोठारा आणि भोकरदन येथील ग्राहकांचे अभिप्राय'
                : 'What Our Customers Say Across Bhokarad, Kothara & Bhokardan'}
            </h2>
            {testimonials.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600">
                <span className="font-semibold text-slate-900 tabular-nums">
                  {averageRating} / 5.0
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {language === 'mr'
                    ? `${testimonials.length} सत्यापित ग्राहक अनुभव`
                    : `${testimonials.length} published customer ${
                        testimonials.length === 1 ? 'testimonial' : 'testimonials'
                      }`}
                </span>
              </div>
            )}
          </div>

          {testimonials.length > 0 && (
            <div
              role="group"
              aria-label={language === 'mr' ? 'परिसरानुसार निवडा' : 'Filter testimonials by area'}
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto max-w-full self-start lg:self-auto"
            >
              {areaTabs.map((tab) => {
                const active = selectedArea === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedArea(tab.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 min-h-[36px] text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-blue-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t(tab.label)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Loading State (only when no cached items exist yet) */}
        {loadingPublic && testimonials.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 flex items-center justify-center gap-2.5 text-sm text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-blue-800 shrink-0" aria-hidden="true" />
            <span>
              {language === 'mr'
                ? 'ग्राहकांचे अभिप्राय लोड होत आहेत...'
                : 'Loading customer testimonials...'}
            </span>
          </div>
        )}

        {/* Empty or Offline Uncached State */}
        {!loadingPublic && testimonials.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 sm:p-10 text-center space-y-3">
            <MessageSquareQuote
              className="w-8 h-8 text-slate-400 mx-auto"
              aria-hidden="true"
            />
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              {firestoreUnavailable
                ? language === 'mr'
                  ? 'अभिप्राय सध्या ऑफलाइन उपलब्ध नाहीत'
                  : 'Customer Testimonials Offline'
                : language === 'mr'
                  ? 'अद्याप कोणतेही ग्राहक अभिप्राय प्रकाशित केलेले नाहीत'
                  : 'No Published Customer Testimonials Yet'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              {firestoreUnavailable
                ? language === 'mr'
                  ? 'इंटरनेट कनेक्शन सुरू झाल्यावर नवीन ग्राहक अभिप्राय येथे पुन्हा दिसतील.'
                  : 'Customer testimonials will load automatically once database connectivity is restored.'
                : language === 'mr'
                  ? 'अ‍ॅडमिन डॅशबोर्डवरून नवीन ग्राहक अभिप्राय जोडल्यानंतर ते येथे थेट दिसतील.'
                  : 'Verified customer testimonials added through the Admin Dashboard will appear here automatically.'}
            </p>
            {firestoreUnavailable && (
              <button
                type="button"
                onClick={() => void handleRetry()}
                disabled={retrying}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#1769AA] bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{language === 'mr' ? 'पुन्हा प्रयत्न करा' : 'Retry'}</span>
              </button>
            )}
          </div>
        )}

        {/* Area Filter Empty State */}
        {testimonials.length > 0 && filteredTestimonials.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
            <p className="text-sm text-slate-700">
              {language === 'mr'
                ? 'या परिसरासाठी अद्याप अभिप्राय उपलब्ध नाहीत.'
                : 'No testimonials found for this selected area yet.'}
            </p>
            <button
              type="button"
              onClick={() => setSelectedArea('all')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-blue-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {language === 'mr' ? 'सर्व भाग पहा' : 'Show All Areas'}
            </button>
          </div>
        )}

        {/* Testimonials 2-Column Grid */}
        {filteredTestimonials.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTestimonials.map((item) => {
              const area = item.areaId || 'bhokardan';
              const locationLabel =
                item.location?.trim() || DEFAULT_LOCATION_BY_AREA[area][language];
              const roleLabel =
                item.role?.trim() ||
                (language === 'mr' ? 'सत्यापित ग्राहक' : 'Verified Customer');
              const serviceLabel =
                item.serviceUsed?.trim() ||
                (language === 'mr'
                  ? 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस'
                  : 'Shriharsh Xerox & Multi Services');

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-7 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs font-medium text-slate-600 flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-blue-800">{serviceLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{locationLabel}</span>
                      </div>
                      <Quote className="w-5 h-5 text-orange-500 shrink-0" aria-hidden="true" />
                    </div>

                    <div
                      className="flex items-center gap-2"
                      aria-label={
                        language === 'mr'
                          ? `${item.rating} पैकी ५ तारे`
                          : `${item.rating} out of 5 stars`
                      }
                    >
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <Star
                            key={starVal}
                            className={`w-4 h-4 ${
                              starVal <= item.rating
                                ? 'fill-orange-500 text-orange-500'
                                : 'text-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-slate-600 tabular-nums">
                        {item.rating}/5
                      </span>
                    </div>

                    <blockquote className="text-sm sm:text-base text-slate-800 leading-relaxed">
                      “{item.feedback}”
                    </blockquote>
                  </div>

                  <footer className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display font-bold text-slate-900">
                        {item.customerName}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-600">{roleLabel}</span>
                    </div>
                    <span className="text-xs text-slate-500">{locationLabel}</span>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
