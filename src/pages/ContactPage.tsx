import {useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
import {ContactEnquirySection} from '../components/ContactEnquirySection';
import {SeoHead} from '../components/SeoHead';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';

export function ContactPage() {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {seoConfig} = useSiteData();
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service') || '';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);
  const title =
    t(seoConfig.pages.contact.title) ||
    (language === 'mr'
      ? 'संपर्क आणि चौकशी | श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस'
      : 'Contact & Enquiry | Shriharsh Xerox & Multi Services');
  const description =
    t(seoConfig.pages.contact.description) ||
    (language === 'mr'
      ? `${config.marathiName} — ${t(config.address)}. ऑनलाइन फॉर्म, ७/१२ उतारा आणि झेरॉक्स सेवेबद्दल चौकशी करा.`
      : `Contact ${config.englishName} at ${t(config.address)} for Xerox, printing, online citizen applications, farmer schemes, and land record services.`);

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: title,
    description,
    url: `${origin}/contact`,
    mainEntity: {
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
  };

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        keywords={seoConfig.metaKeywords}
        siteName={siteBrandName}
        language={language}
        jsonLd={contactSchema}
      />
      <ContactEnquirySection preselectedService={serviceParam} />
    </>
  );
}
