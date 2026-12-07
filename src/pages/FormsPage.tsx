import {ArrowLeft, ClipboardList} from 'lucide-react';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {PublicFormsSection} from '../components/PublicFormsSection';
import {SeoHead} from '../components/SeoHead';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';

export function FormsPage() {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {forms, seoConfig} = useSiteData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);
  const title =
    t(seoConfig.pages.forms.title) ||
    (language === 'mr'
      ? `ऑनलाइन अर्ज फॉर्म | ${config.marathiName}`
      : `Online Service Forms | ${config.englishName}`);
  const description =
    t(seoConfig.pages.forms.description) ||
    (language === 'mr'
      ? 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेसचे सक्रिय ग्राहक ऑनलाइन चौकशी व सेवा फॉर्म.'
      : 'Active customer online enquiry and service request forms for Shriharsh Xerox & Multi Services.');

  return (
    <div className="bg-[#F5F8FC] min-h-[75vh]">
      <SeoHead
        title={title}
        description={description}
        keywords={seoConfig.metaKeywords}
        siteName={siteBrandName}
        language={language}
      />

      <div className="bg-[#12304A] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-xs sm:text-sm font-semibold text-amber-300">
            {language === 'mr'
              ? 'ग्राहक ऑनलाइन फॉर्म पोर्टल'
              : 'Customer Online Forms Portal'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            {language === 'mr' ? 'ऑनलाइन सेवा अर्ज फॉर्म' : 'Online Service Enquiry Forms'}
          </h1>
          <p className="text-slate-200 max-w-2xl text-sm sm:text-base">
            {language === 'mr'
              ? 'पॅन कार्ड, ७/१२ उतारा, दाखले व इतर सेवांसाठी तुमची प्राथमिक माहिती ऑनलाइन पाठवा.'
              : 'Submit pre-visit details or document enquiries directly to our shop counter.'}
          </p>
        </div>
      </div>

      {forms.length > 0 ? (
        <PublicFormsSection />
      ) : (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#1769AA]/10 border border-blue-200 text-[#1769AA]">
            <ClipboardList className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#12304A]">
            {language === 'mr'
              ? 'सध्या कोणताही विशेष ऑनलाइन फॉर्म सक्रिय नाही'
              : 'No Specialized Online Forms Are Active Right Now'}
          </h2>
          <p className="text-sm text-slate-600">
            {language === 'mr'
              ? 'तुम्ही थेट आमच्या सामान्य संपर्क व चौकशी फॉर्मद्वारे संदेश पाठवू शकता.'
              : 'You can use our standard contact & enquiry form to request any service.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/contact"
              className="px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl transition-colors"
            >
              {language === 'mr' ? 'सामान्य चौकशी फॉर्मवर जा' : 'Open General Enquiry'}
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[44px] text-sm font-semibold text-[#12304A] bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'mr' ? 'सर्व सेवा पहा' : 'Browse Services'}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
