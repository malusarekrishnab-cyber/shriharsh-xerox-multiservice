import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  ClipboardList,
  Info,
  MessageCircle,
  ShieldAlert,
  Square,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {SeoHead} from '../components/SeoHead';
import {SmartImage} from '../components/SmartImage';
import {sanitizeWhatsAppDigits} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {
  formatServicePrice,
  getAvailabilityStatusMeta,
  resolveCategoryImage,
} from '../utils/serviceFormatters';

export function ServiceDetailPage() {
  const {slug} = useParams<{slug: string}>();
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {services, forms, seoConfig, getServiceBySlugLive, getCategoryByIdLive} =
    useSiteData();

  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});

  const service = slug ? getServiceBySlugLive(slug) : undefined;
  const category = service ? getCategoryByIdLive(service.categoryId) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
    setCheckedDocs({});
  }, [slug]);

  const toggleDoc = (idx: number) => {
    setCheckedDocs((prev) => ({...prev, [idx]: !prev[idx]}));
  };

  if (!service || !category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <SeoHead
          title={
            language === 'mr'
              ? 'सेवा सापडली नाही | श्रीहर्ष झेरॉक्स'
              : 'Service Not Found | Shriharsh Xerox'
          }
          description={t(config.address)}
          language={language}
        />
        <h1 className="font-display text-2xl font-bold text-[#12304A]">
          {language === 'mr' ? 'सेवा सापडली नाही' : 'Service Not Found'}
        </h1>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'mr' ? 'सर्व सेवा पहा' : 'Back to Services'}</span>
        </Link>
      </div>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const serviceUrl = `${origin}/services/${service.slug}`;
  const resolvedImage =
    service.imageUrl || resolveCategoryImage(category.id, category.image);
  const serviceImageUrl = resolvedImage.startsWith('http')
    ? resolvedImage
    : `${origin}${resolvedImage}`;
  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);
  const titleSuffix =
    t(seoConfig.serviceDetailSuffix) || siteBrandName;
  const localizedTitle = `${t(service.name)} | ${titleSuffix}`;
  const localizedDescription = `${t(service.summary)} ${t(config.address)}.`;

  const formattedPrice = formatServicePrice(service, language);
  const statusMeta = getAvailabilityStatusMeta(service.availabilityStatus, language);
  const linkedForm = forms.find((f) => f.linkedServiceId === service.id && f.active);
  const totalDocs = service.documentsRequired.length;
  const checkedCount = Object.values(checkedDocs).filter(Boolean).length;

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${serviceUrl}#service`,
        name: t(service.name),
        alternateName: language === 'mr' ? service.name.en : service.name.mr,
        serviceType: t(category.name),
        category: t(category.name),
        description: t(service.details),
        url: serviceUrl,
        image: serviceImageUrl,
        provider: {
          '@type': 'LocalBusiness',
          name: config.englishName,
          alternateName: config.marathiName,
          ...(config.phone ? {telephone: config.phone} : {}),
          ...(config.email ? {email: config.email} : {}),
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Bhokarad, Kothara',
            addressLocality: 'Bhokardan',
            addressRegion: 'Maharashtra',
            addressCountry: 'IN',
          },
        },
        areaServed: [
          {'@type': 'Place', name: 'Bhokarad'},
          {'@type': 'Place', name: 'Kothara'},
          {'@type': 'AdministrativeArea', name: 'Bhokardan'},
          {'@type': 'AdministrativeArea', name: 'Jalna'},
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: language === 'mr' ? 'मुख्यपृष्ठ' : 'Home',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: t(category.name),
            item: `${origin}/services?category=${category.id}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: t(service.name),
            item: serviceUrl,
          },
        ],
      },
    ],
  };

  const related = services.filter(
    (item) =>
      item.categoryId === service.categoryId &&
      item.id !== service.id &&
      item.active !== false
  );
  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);
  const waText = encodeURIComponent(
    language === 'mr'
      ? `नमस्कार ${config.marathiName}, मला "${service.name.mr}" या सेवेबद्दल चौकशी करायची आहे.`
      : `Hello ${config.englishName}, I would like to enquire about "${service.name.en}".`
  );

  return (
    <div className="bg-[#F5F8FC] py-10 sm:py-14 min-h-[75vh]">
      <SeoHead
        title={localizedTitle}
        description={localizedDescription}
        keywords={seoConfig.metaKeywords}
        siteName={siteBrandName}
        ogType="article"
        imagePath={resolvedImage}
        language={language}
        jsonLd={serviceJsonLd}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          to={`/services?category=${category.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1769AA] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>
            {category.number}. {t(category.name)}
          </span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 h-56 md:h-auto min-h-[240px]">
              <SmartImage
                src={resolvedImage}
                alt={t(category.imageAlt)}
                fallbackTitle={t(service.name)}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-mono text-[#1769AA] font-bold">
                  {category.number} · {t(category.name)}
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.textClass}`}
                >
                  <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
                  {statusMeta.label}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#12304A] headline-balance">
                {t(service.name)}
              </h1>

              {formattedPrice ? (
                <div className="rounded-xl border border-blue-200 bg-[#F5F8FC] px-4 py-2.5 inline-flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    {language === 'mr' ? 'सेवा दर:' : 'Configured Rate:'}
                  </span>
                  <span className="font-mono text-base font-bold text-[#1769AA] tabular-nums">
                    {formattedPrice}
                  </span>
                </div>
              ) : (
                <p className="text-xs sm:text-sm font-medium text-slate-600">
                  {language === 'mr'
                    ? 'अचूक शुल्कासाठी केंद्रावर संपर्क साधा.'
                    : 'Contact the center for applicable service fees.'}
                </p>
              )}

              <p className="text-base text-slate-700 leading-relaxed">
                {t(service.details)}
              </p>

              {service.requiresOfficialAuthorization && !config.aadhaarAuthorized && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
                  <ShieldAlert
                    className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    {service.authorizationNote
                      ? t(service.authorizationNote)
                      : language === 'mr'
                        ? 'केवळ अधिकृत परवानगी असल्यासच ही सेवा दिली जाते.'
                        : 'Available strictly only when officially authorized.'}
                  </span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}?text=${waText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-bold text-white bg-[#16A34A] hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>
                      {language === 'mr' ? 'WhatsApp वर चौकशी करा' : 'WhatsApp Enquiry'}
                    </span>
                  </a>
                )}

                <Link
                  to={`/contact?service=${encodeURIComponent(t(service.name))}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>
                    {language === 'mr' ? 'ऑनलाइन चौकशी फॉर्म भरा' : 'Enquire About This Service'}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                {linkedForm && (
                  <Link
                    to="/forms"
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] text-sm font-semibold text-[#12304A] bg-[#F5F8FC] border border-slate-300 hover:border-[#1769AA] rounded-xl transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 text-[#1769AA]" aria-hidden="true" />
                    <span>{t(linkedForm.title)}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Processing Instructions */}
        {service.processingInstructions && t(service.processingInstructions) && (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-[#1769AA] shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#12304A]">
                {language === 'mr' ? 'प्रक्रिया व वेळ' : 'Processing Instructions'}
              </h2>
            </div>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {t(service.processingInstructions)}
            </p>
          </div>
        )}

        {/* Interactive Document Checklist */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#12304A]">
                {language === 'mr'
                  ? 'आवश्यक कागदपत्रांची चेकलिस्ट (Document Checklist)'
                  : 'Required Documents Checklist'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {language === 'mr'
                  ? 'केंद्रावर येण्यापूर्वी कोणती कागदपत्रे तयार आहेत ते येथे तपासा (खूण करा).'
                  : 'Tap each item below to tick off the documents you have ready before visiting.'}
              </p>
            </div>
            {totalDocs > 0 && (
              <span className="text-xs sm:text-sm font-bold text-[#1769AA] bg-[#F5F8FC] border border-slate-200 px-3 py-1.5 rounded-lg tabular-nums">
                {checkedCount} / {totalDocs}{' '}
                {language === 'mr' ? 'तयार' : 'Ready'}
              </span>
            )}
          </div>

          <ul className="space-y-2.5">
            {service.documentsRequired.map((doc, idx) => {
              const isChecked = Boolean(checkedDocs[idx]);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleDoc(idx)}
                    aria-pressed={isChecked}
                    className={`w-full text-left flex items-start gap-3 p-3.5 min-h-[48px] rounded-xl border transition-colors cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-50/70 border-emerald-300 text-[#12304A]'
                        : 'bg-[#F5F8FC] border-slate-200 text-slate-800 hover:border-[#1769AA]'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare
                        className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-5 h-5 text-slate-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-sm sm:text-base leading-snug ${
                        isChecked ? 'font-semibold text-[#15803D]' : 'font-medium'
                      }`}
                    >
                      {t(doc)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
            {language === 'mr'
              ? 'टीप: अर्जाच्या प्रकारानुसार अतिरिक्त कागदपत्रे लागू शकतात. येण्यापूर्वी चौकशी करून खात्री करा.'
              : 'Note: Exact requirements may vary by portal or applicant category. Please enquire before visiting.'}
          </p>
        </div>

        {/* Related Services */}
        {related.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#12304A]">
              {language === 'mr'
                ? 'या विभागातील इतर सेवा'
                : 'Other Services in This Category'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/services/${item.slug}`}
                  className="rounded-2xl border border-slate-200 bg-white shadow-xs p-5 hover:border-[#1769AA] transition-colors space-y-1.5"
                >
                  <h3 className="font-display text-base font-bold text-[#12304A]">
                    {t(item.name)}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {t(item.summary)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
