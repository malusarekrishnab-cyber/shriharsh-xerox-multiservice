import {
  ArrowRight,
  Award,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {OperatingHours} from '../components/OperatingHours';
import {SeoHead} from '../components/SeoHead';
import {SmartImage} from '../components/SmartImage';
import {
  sanitizePhoneForHref,
  sanitizeWhatsAppDigits,
} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {HERO_IMAGE_PATH} from '../data/services';

export function AboutPage() {
  const {language, t, copy} = useLanguage();
  const {config} = useBusinessConfig();
  const {categories, content, seoConfig} = useSiteData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);
  const title =
    language === 'mr'
      ? `आमच्याबद्दल | ${config.marathiName}`
      : `About Us | ${config.englishName}`;
  const description =
    t(content.aboutSubtitle) ||
    (language === 'mr'
      ? 'भोकरद, कोठारा, भोकरदन (जालना) येथील नागरिक, विद्यार्थी आणि शेतकऱ्यांसाठी झेरॉक्स, प्रिंटिंग, ऑनलाइन फॉर्म व शासकीय सेवा केंद्र.'
      : 'Trusted local digital citizen center in Bhokarad, Kothara, Bhokardan (Jalna) for Xerox, printing, online forms, government applications, and agriculture services.');

  const phoneHref = sanitizePhoneForHref(config.phone);
  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);
  const shopImages = config.shopImages || [];

  const highlights =
    language === 'mr'
      ? [
          'सोप्या व अचूक मराठी मार्गदर्शनासह ऑनलाइन अर्ज व कागदपत्र तपासणी.',
          'झेरॉक्स, कलर प्रिंटिंग, लॅमिनेशन, पासपोर्ट फोटो आणि स्कॅनिंग एकाच छताखाली.',
          'पीएम किसान, पीक विमा, ७/१२ उतारा व इतर कृषी/महसूल पोर्टलसाठी मदत.',
          'कोणतेही अनधिकृत शुल्क नाही — प्रत्येक अर्जाची अधिकृत पावती व स्पष्ट माहिती.',
        ]
      : [
          'Clear Marathi and English guidance with pre-submission document verification.',
          'Xerox, color printing, lamination, passport photos, and scanning under one roof.',
          'Citizen portal assistance for PM-KISAN, crop insurance, 7/12 extracts, and certificates.',
          'Transparent counter service with official portal acknowledgement receipts.',
        ];

  return (
    <div className="bg-[#F5F8FC] min-h-screen">
      <SeoHead
        title={title}
        description={description}
        keywords={seoConfig.metaKeywords}
        siteName={siteBrandName}
        language={language}
      />

      {/* Navy Page Header */}
      <section className="bg-[#12304A] text-white border-b border-[#1769AA]/30 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-300">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.hero.locationLine}</span>
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {t(content.aboutTitle) ||
              (language === 'mr'
                ? 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस बद्दल'
                : 'About Shriharsh Xerox & Multi Services')}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Core Center Story */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#1769AA]/10 text-[#1769AA] flex items-center justify-center shrink-0">
                  <Printer className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#12304A]">
                    {language === 'mr'
                      ? config.marathiName
                      : config.englishName}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {t(config.address)}
                  </p>
                </div>
              </div>

              {t(config.description || {mr: '', en: ''}) && (
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {t(config.description || {mr: '', en: ''})}
                </p>
              )}

              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-[#12304A]">
                  {language === 'mr' ? 'आमच्या सेवांची वैशिष्ट्ये' : 'How We Serve Citizens'}
                </h3>
                <ul className="space-y-2.5">
                  {highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#16A34A] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-blue-200 bg-[#F5F8FC] p-4 flex items-start gap-3">
                <ShieldCheck
                  className="w-5 h-5 text-[#1769AA] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {t(content.footerDisclaimer)}
                </p>
              </div>
            </div>

            {/* Quick Category Overview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#1769AA]" aria-hidden="true" />
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#12304A]">
                    {language === 'mr'
                      ? `उपलब्ध सेवा विभाग (${categories.length})`
                      : `Available Service Categories (${categories.length})`}
                  </h2>
                </div>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#1769AA] hover:underline"
                >
                  <span>{language === 'mr' ? 'सर्व सेवा पहा' : 'View All'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/services?category=${cat.id}`}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#1769AA] hover:bg-[#F5F8FC] transition-colors text-sm font-semibold text-[#12304A]"
                  >
                    <span className="truncate">
                      {cat.number}. {t(cat.name)}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#1769AA] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Visual, Hours & Quick Contact */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="h-52 sm:h-60 bg-slate-100">
                <SmartImage
                  src={content.heroBannerUrl?.trim() || HERO_IMAGE_PATH}
                  alt={
                    language === 'mr'
                      ? config.marathiName
                      : config.englishName
                  }
                  fallbackTitle={config.marathiName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-3">
                <h3 className="font-display text-base font-bold text-[#12304A]">
                  {language === 'mr' ? 'थेट संपर्क साधा' : 'Visit or Contact Us'}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-bold text-white bg-[#16A34A] hover:bg-emerald-700 rounded-xl transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                  {config.phone && (
                    <a
                      href={`tel:${phoneHref}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-bold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl transition-colors"
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>{language === 'mr' ? 'कॉल करा' : 'Call Shop'}</span>
                    </a>
                  )}
                  <Link
                    to="/contact"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-bold text-[#12304A] bg-[#F5F8FC] border border-slate-200 hover:border-[#1769AA] rounded-xl transition-colors"
                  >
                    <span>
                      {language === 'mr' ? 'संपर्क पृष्ठ व नकाशा पहा' : 'Contact Page & Map'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {shopImages.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <h3 className="font-display text-sm font-bold text-[#12304A]">
                  {language === 'mr' ? 'केंद्राची छायाचित्रे' : 'Center Photos'}
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {shopImages.map((url, idx) => (
                    <img
                      key={`${url}-${idx}`}
                      src={url}
                      alt=""
                      className="w-full h-28 object-cover rounded-xl border border-slate-200"
                    />
                  ))}
                </div>
              </div>
            )}

            <OperatingHours variant="light" />
          </div>
        </div>
      </div>
    </div>
  );
}
