import {useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
import {SeoHead} from '../components/SeoHead';
import {ServicePricingSection} from '../components/ServicePricingSection';
import {ServicesExplorer} from '../components/ServicesExplorer';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {ServiceCategoryId} from '../types';
import {resolveCategoryImage} from '../utils/serviceFormatters';

export function ServicesPage() {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {categories, services, seoConfig, getCategoryByIdLive} = useSiteData();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const validCategory = categories.some((c) => c.id === categoryParam)
    ? (categoryParam as ServiceCategoryId)
    : 'all';

  const activeCat =
    validCategory !== 'all' ? getCategoryByIdLive(validCategory) : undefined;
  const listedServices =
    validCategory === 'all'
      ? services
      : services.filter((s) => s.categoryId === validCategory);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [validCategory]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);
  const pageTitle = activeCat
    ? `${t(activeCat.name)} | ${siteBrandName}`
    : t(seoConfig.pages.services.title) ||
      (language === 'mr'
        ? `सर्व सेवा | ${config.marathiName}`
        : `All Services | ${config.englishName}`);
  const pageDescription = activeCat
    ? `${t(activeCat.shortDesc)} ${t(config.address)}.`
    : t(seoConfig.pages.services.description) ||
      (language === 'mr'
        ? 'झेरॉक्स, प्रिंटिंग, शासकीय फॉर्म, आधार मार्गदर्शन, कृषी योजना आणि ७/१२ नोंदीची संपूर्ण यादी — भोकरद, कोठारा, भोकरदन, जालना.'
        : 'Browse Xerox, printing, government portal assistance, basic Aadhaar help, agriculture schemes, and 7/12 & 8A land records in Bhokarad, Kothara, Jalna.');

  const servicesDirectorySchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pageTitle,
    description: pageDescription,
    url: `${origin}/services${validCategory !== 'all' ? `?category=${validCategory}` : ''}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: listedServices.length,
      itemListElement: listedServices.map((svc, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: t(svc.name),
        url: `${origin}/services/${svc.slug}`,
      })),
    },
  };

  return (
    <div className="bg-[#F5F8FC] min-h-[70vh]">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        keywords={seoConfig.metaKeywords}
        siteName={siteBrandName}
        imagePath={activeCat ? resolveCategoryImage(activeCat.id, activeCat.image) : undefined}
        language={language}
        jsonLd={servicesDirectorySchema}
      />
      <div className="bg-[#12304A] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs sm:text-sm font-semibold text-amber-300">
            {language === 'mr'
              ? 'भोकरद, कोठारा, ता. भोकरदन, जि. जालना'
              : 'Bhokarad, Kothara, Taluka Bhokardan, District Jalna'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
            {language === 'mr'
              ? 'सर्व डिजिटल व दस्तऐवज सेवा'
              : 'Complete Service Directory'}
          </h1>
          <p className="text-slate-200 mt-2 max-w-2xl text-sm sm:text-base">
            {language === 'mr'
              ? 'झेरॉक्स, प्रिंटिंग, ऑनलाइन फॉर्म, शासकीय सेवा, आधार, कृषी योजना आणि ७/१२ नोंदीची संपूर्ण यादी.'
              : 'Browse Xerox, printing, online forms, government services, basic Aadhaar help, agriculture schemes, and 7/12 & 8A land records.'}
          </p>
        </div>
      </div>

      <ServicesExplorer key={validCategory} initialCategory={validCategory} />

      <ServicePricingSection />
    </div>
  );
}
