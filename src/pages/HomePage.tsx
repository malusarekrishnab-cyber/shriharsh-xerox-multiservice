import {
  ArrowRight,
  Award,
  Clock,
  FileCheck2,
  Fingerprint,
  FolderPlus,
  Landmark,
  MapPin,
  MapPinned,
  Megaphone,
  MessageCircle,
  Phone,
  Printer,
  Settings,
  ShieldAlert,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {ContactEnquirySection} from '../components/ContactEnquirySection';
import {FAQSection} from '../components/FAQSection';
import {NoticeBoard} from '../components/NoticeBoard';
import {PublicFormsSection} from '../components/PublicFormsSection';
import {SeoHead} from '../components/SeoHead';
import {ServicePricingSection} from '../components/ServicePricingSection';
import {ServiceStatusSection} from '../components/ServiceStatusSection';
import {ServicesExplorer} from '../components/ServicesExplorer';
import {SmartImage} from '../components/SmartImage';
import {TestimonialsSection} from '../components/TestimonialsSection';
import {
  sanitizePhoneForHref,
  sanitizeWhatsAppDigits,
} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {HERO_IMAGE_PATH} from '../data/services';

function CategoryVisualIcon({categoryId}: {categoryId: string}) {
  switch (categoryId) {
    case 'xerox-printing':
      return <Printer className="w-6 h-6" aria-hidden="true" />;
    case 'online-forms':
      return <FileCheck2 className="w-6 h-6" aria-hidden="true" />;
    case 'government-services':
      return <Landmark className="w-6 h-6" aria-hidden="true" />;
    case 'aadhaar':
      return <Fingerprint className="w-6 h-6" aria-hidden="true" />;
    case 'agriculture':
      return <Sprout className="w-6 h-6" aria-hidden="true" />;
    case 'land-records':
      return <MapPinned className="w-6 h-6" aria-hidden="true" />;
    case 'certificate-services':
      return <Award className="w-6 h-6" aria-hidden="true" />;
    default:
      return <FolderPlus className="w-6 h-6" aria-hidden="true" />;
  }
}

export function HomePage() {
  const {language, t, copy} = useLanguage();
  const {config, openSettings} = useBusinessConfig();
  const {categories, content, seoConfig} = useSiteData();
  const location = useLocation();
  const [selectedEnquiryService, setSelectedEnquiryService] = useState('');
  const [showUnauthorizedBanner, setShowUnauthorizedBanner] = useState(
    Boolean(
      (location.state as {unauthorizedAdminRedirect?: boolean} | null)
        ?.unauthorizedAdminRedirect
    )
  );

  useEffect(() => {
    const flagged = Boolean(
      (location.state as {unauthorizedAdminRedirect?: boolean} | null)
        ?.unauthorizedAdminRedirect
    );
    if (flagged) {
      setShowUnauthorizedBanner(true);
    }
  }, [location.state]);

  const todayHoursLabel = useMemo(() => {
    if (config.holidayNotice?.enabled) {
      return language === 'mr'
        ? 'आज सुट्टी / विशेष वेळ लागू'
        : 'Holiday / Special Notice Today';
    }
    const jsDay = new Date().getDay();
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    const entry = config.openingHours[idx];
    if (!entry) return '';
    if (entry.isClosed) {
      return language === 'mr' ? 'आज बंद (Closed Today)' : 'Closed Today';
    }
    if (entry.openTime && entry.closeTime) {
      return language === 'mr'
        ? `आज उघडे: ${entry.openTime} – ${entry.closeTime}`
        : `Open Today: ${entry.openTime} – ${entry.closeTime}`;
    }
    return t(entry.hours);
  }, [config.openingHours, config.holidayNotice?.enabled, language, t]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const heroVisualUrl = content.heroBannerUrl?.trim() || HERO_IMAGE_PATH;
  const fallbackHomeTitle =
    language === 'mr'
      ? `${config.marathiName} | भोकरद, कोठारा`
      : `${config.englishName} | Bhokarad, Kothara`;
  const fallbackHomeDesc =
    t(config.description || {mr: '', en: ''}) ||
    (language === 'mr'
      ? 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस, भोकरद, कोठारा, ता. भोकरदन, जि. जालना — झेरॉक्स, प्रिंटिंग, ऑनलाइन अर्ज, शासकीय सेवा आणि कृषी सेवा एकाच ठिकाणी.'
      : 'Xerox, printing, online forms, government services, and agriculture services in Bhokarad, Kothara, Bhokardan, Jalna.');
  const homeTitle = t(seoConfig.pages.home.title) || fallbackHomeTitle;
  const homeDescription = t(seoConfig.pages.home.description) || fallbackHomeDesc;
  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        name: config.englishName,
        alternateName: config.marathiName,
        url: `${origin}/`,
        image: heroVisualUrl.startsWith('http')
          ? heroVisualUrl
          : `${origin}${heroVisualUrl}`,
        description: homeDescription,
        ...(config.phone ? {telephone: config.phone} : {}),
        ...(config.email ? {email: config.email} : {}),
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Bhokarad, Kothara',
          addressLocality: 'Bhokardan',
          addressRegion: 'Maharashtra',
          addressCountry: 'IN',
        },
        areaServed: ['Bhokarad', 'Kothara', 'Bhokardan', 'Jalna'],
      },
      {
        '@type': 'FAQPage',
        mainEntity: (content.faqItems || []).map((item) => ({
          '@type': 'Question',
          name: t(item.question),
          acceptedAnswer: {
            '@type': 'Answer',
            text: t(item.answer),
          },
        })),
      },
    ],
  };

  const phoneHref = sanitizePhoneForHref(config.phone);
  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);
  const waPrefill = encodeURIComponent(
    language === 'mr'
      ? `नमस्कार ${config.marathiName}, मला सेवेबद्दल माहिती हवी आहे.`
      : `Hello ${config.englishName}, I would like information about your services.`
  );

  return (
    <div className="bg-[#F5F8FC]">
      <SeoHead
        title={homeTitle}
        description={homeDescription}
        keywords={seoConfig.metaKeywords}
        siteName={siteBrandName}
        imagePath={heroVisualUrl}
        language={language}
        jsonLd={homeJsonLd}
      />

      {showUnauthorizedBanner && (
        <div
          role="alert"
          className="bg-red-50 border-b border-red-200 text-red-900 px-4 py-3 text-xs sm:text-sm"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
              <span>
                {language === 'mr'
                  ? 'अ‍ॅडमिन डॅशबोर्ड प्रवेश केवळ दोन अधिकृत ईमेल खात्यांपुरता मर्यादित आहे. आपल्याला मुख्यपृष्ठावर परत पाठवले आहे.'
                  : 'Admin Dashboard access is strictly restricted to the two authorized administrator emails. Redirected to the homepage.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowUnauthorizedBanner(false)}
              aria-label="Dismiss notice"
              className="p-1 text-red-700 hover:text-red-950 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Admin Announcement Strip (when enabled) */}
      {content.announcement?.enabled && t(content.announcement.text) && (
        <div
          role="region"
          aria-label="Center Announcement"
          className="bg-[#F59E0B] text-[#12304A] py-2.5 px-4 text-xs sm:text-sm font-bold"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(content.announcement.text)}</span>
          </div>
        </div>
      )}

      {/* Dark Navy Hero Section */}
      <section className="bg-[#12304A] text-white border-b border-[#1769AA]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2.5">
                <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-300">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {config.marathiName} · {copy.hero.locationLine}
                  </span>
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-snug headline-balance text-white">
                  {t(content.heroTitle) || copy.hero.headline}
                </h1>
              </div>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {t(content.heroSubtitle) || copy.hero.subtitle}
              </p>

              {/* 3 Large Touch-Friendly Primary Actions */}
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 pt-1">
                <a
                  href="#categories"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm sm:text-base font-extrabold text-[#12304A] bg-[#F59E0B] hover:bg-amber-400 rounded-xl shadow-sm transition-colors whitespace-nowrap"
                >
                  <span>{copy.hero.browseServices}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                {waDigits ? (
                  <a
                    href={`https://wa.me/${waDigits}?text=${waPrefill}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-base font-bold text-white bg-[#16A34A] hover:bg-emerald-700 rounded-xl shadow-sm transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{copy.hero.whatsappEnquiry}</span>
                  </a>
                ) : (
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-base font-bold text-white bg-[#16A34A] hover:bg-emerald-700 rounded-xl shadow-sm transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{copy.hero.whatsappEnquiry}</span>
                  </a>
                )}

                {config.phone ? (
                  <a
                    href={`tel:${phoneHref}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-base font-bold text-[#12304A] bg-white hover:bg-[#F5F8FC] rounded-xl shadow-sm transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 shrink-0 text-[#1769AA]" aria-hidden="true" />
                    <span>{copy.hero.callNow}</span>
                  </a>
                ) : (
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-base font-bold text-[#12304A] bg-white hover:bg-[#F5F8FC] rounded-xl shadow-sm transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 shrink-0 text-[#1769AA]" aria-hidden="true" />
                    <span>{copy.hero.callNow}</span>
                  </a>
                )}
              </div>

              {/* Shop Location + Live Hours Summary Strip */}
              <div className="pt-4 border-t border-blue-900/70 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-200">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {todayHoursLabel && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{todayHoursLabel}</span>
                    </span>
                  )}
                  <span className="text-slate-300">
                    {t(config.address)}
                  </span>
                </div>

                {(!config.phone || !config.whatsappNumber) && (
                  <button
                    type="button"
                    onClick={openSettings}
                    className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.hero.configureHint}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-60 sm:h-72 lg:h-80 rounded-2xl overflow-hidden border border-blue-800/80 bg-[#1769AA]/20 shadow-lg">
                <SmartImage
                  src={heroVisualUrl}
                  alt={
                    language === 'mr'
                      ? 'श्रीहर्ष झेरॉक्स आणि डिजिटल सेवा केंद्र'
                      : 'Shriharsh Xerox & Multi Services center'
                  }
                  fallbackTitle={config.marathiName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Promotional Banner managed by Admin */}
      {content.promotionalBanner?.enabled &&
        (t(content.promotionalBanner.title) || t(content.promotionalBanner.description)) && (
          <section className="bg-amber-50 border-b border-amber-200 py-3.5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start sm:items-center gap-3">
                <Sparkles className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <div>
                  {t(content.promotionalBanner.title) && (
                    <h2 className="font-display text-sm sm:text-base font-bold text-[#12304A]">
                      {t(content.promotionalBanner.title)}
                    </h2>
                  )}
                  {t(content.promotionalBanner.description) && (
                    <p className="text-xs sm:text-sm text-slate-700">
                      {t(content.promotionalBanner.description)}
                    </p>
                  )}
                </div>
              </div>
              <a
                href="#contact"
                className="text-xs sm:text-sm font-bold text-[#1769AA] hover:underline whitespace-nowrap shrink-0"
              >
                {language === 'mr' ? 'अधिक माहिती घ्या →' : 'Enquire Now →'}
              </a>
            </div>
          </section>
        )}

      {/* Shop Notice Board */}
      <NoticeBoard />

      {/* 8 Visual Service Categories Section */}
      <section
        id="categories"
        aria-labelledby="categories-heading"
        className="py-12 sm:py-14 bg-[#F5F8FC]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-amber-700">
                {language === 'mr' ? '८ प्रमुख सेवा विभाग' : '8 Service Categories'}
              </p>
              <h2
                id="categories-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#12304A] mt-1 headline-balance"
              >
                {language === 'mr'
                  ? 'आपल्या कामाचा विभाग निवडा'
                  : 'Browse Services by Category'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/forms"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-[#1769AA] bg-white border border-slate-200 hover:border-[#1769AA] rounded-xl transition-colors whitespace-nowrap"
              >
                <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{language === 'mr' ? 'ऑनलाइन फॉर्म भरा' : 'Online Forms'}</span>
              </Link>
              <a
                href="#status-tracker"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-[#12304A] bg-white border border-slate-200 hover:border-[#1769AA] rounded-xl transition-colors whitespace-nowrap"
              >
                <span>{language === 'mr' ? 'अर्जाची स्थिती पहा' : 'Track Application'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/services?category=${cat.id}`}
                className="group rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-[#1769AA] hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4 min-h-[172px]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-11 h-11 rounded-xl bg-[#F5F8FC] text-[#1769AA] group-hover:bg-[#1769AA] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                      <CategoryVisualIcon categoryId={cat.id} />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-400">
                      {cat.number}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#12304A] group-hover:text-[#1769AA] transition-colors leading-snug">
                      {t(cat.name)}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1 line-clamp-2">
                      {t(cat.shortDesc)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1769AA]">
                  <span>{language === 'mr' ? 'सेवा पहा' : 'View Services'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Searchable Services Section (Featured preview + instant full search) */}
      <ServicesExplorer
        compactMode
        onSelectServiceForEnquiry={(svcName) => setSelectedEnquiryService(svcName)}
      />

      {/* Focused Service Rates Table */}
      <ServicePricingSection />

      {/* Active Dynamic Customer Forms (automatically rendered if admin creates active forms) */}
      <PublicFormsSection />

      {/* Contact, Google Maps & Enquiry Form */}
      <ContactEnquirySection preselectedService={selectedEnquiryService} />

      {/* Application / Service Status Tracker */}
      <ServiceStatusSection />

      {/* Verified Firestore Customer Testimonials */}
      <TestimonialsSection />

      {/* FAQ Section */}
      <FAQSection />
    </div>
  );
}
