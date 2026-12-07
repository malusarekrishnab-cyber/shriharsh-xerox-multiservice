import {ArrowLeft, FileText, Lock, ShieldCheck} from 'lucide-react';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {SeoHead} from '../components/SeoHead';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';

export function PrivacyPolicyPage() {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {seoConfig} = useSiteData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const siteBrandName =
    t(seoConfig.siteName) ||
    (language === 'mr' ? config.marathiName : config.englishName);
  const title =
    language === 'mr'
      ? `गोपनीयता धोरण | ${config.marathiName}`
      : `Privacy Policy | ${config.englishName}`;
  const description =
    language === 'mr'
      ? `${config.marathiName} — ग्राहकांच्या माहितीची सुरक्षा व गोपनीयता धोरण.`
      : `Privacy and data handling policy for visitors and customers of ${config.englishName}.`;

  const sections =
    language === 'mr'
      ? [
          {
            heading: '१. लॉगिनशिवाय मुक्त सेवा माहिती',
            body: 'या वेबसाइटवरील सर्व सेवा माहिती, आवश्यक कागदपत्रांची यादी, सूचना फलक आणि दरपत्रक पाहण्यासाठी कोणत्याही ग्राहक लॉगिन किंवा नोंदणीची आवश्यकता नाही.',
          },
          {
            heading: '२. चौकशी व ऑनलाइन फॉर्मद्वारे गोळा होणारी माहिती',
            body: 'जेव्हा आपण स्वतःहून चौकशी फॉर्म किंवा ऑनलाइन अर्ज फॉर्म भरता, तेव्हा केवळ आपण दिलेले नाव, मोबाईल नंबर, गाव, निवडलेली सेवा आणि अर्जाशी संबंधित तपशील सेवा पूर्ण करण्यासाठी वापरले जातात.',
          },
          {
            heading: '३. संवेदनशील माहिती व OTP सुरक्षा',
            body: 'आमचे केंद्र किंवा वेबसाइटवरील कोणताही सहाय्यक कधीही आधार OTP, बँक पिन, एटीएम पासवर्ड किंवा खाजगी लॉगिन तपशील मागत नाही. कृपया अशी माहिती कोठेही शेअर करू नका.',
          },
          {
            heading: '४. माहितीची सुरक्षा व अ‍ॅडमिन प्रवेश',
            body: 'ग्राहकांनी पाठवलेले चौकशी तपशील केवळ अधिकृत केंद्र प्रशासकांनाच पाहता येतात. सार्वजनिक अभ्यागतांना इतर कोणत्याही ग्राहकाची माहिती दिसत नाही.',
          },
          {
            heading: '५. माहिती दुरुस्ती किंवा काढून टाकण्यासाठी संपर्क',
            body: 'आपण पाठवलेली चौकशी किंवा फॉर्म माहिती अद्ययावत करायची असल्यास किंवा काढून टाकायची असल्यास थेट दुकानावर किंवा संपर्क पृष्ठाद्वारे संपर्क साधू शकता.',
          },
        ]
      : [
          {
            heading: '1. Public Browsing Without Customer Login',
            body: 'No customer login, account registration, or sign-up is required to browse services, required document checklists, rate tables, or shop notices on this website.',
          },
          {
            heading: '2. Information Submitted Through Enquiry & Service Forms',
            body: 'When you voluntarily submit a contact enquiry or an online service form, we collect only the name, phone number, village, service selection, and details you enter strictly to assist with your requested service.',
          },
          {
            heading: '3. Sensitive Credentials & OTP Protection',
            body: 'Neither our center nor our website assistant ever requests Aadhaar OTPs, banking PINs, or account passwords online. Never share secret OTPs or passwords through website chats or public forms.',
          },
          {
            heading: '4. Data Access & Security Controls',
            body: 'Customer enquiries and form submissions are stored securely and restricted by Firebase Security Rules so only authorized shop administrators can review them to fulfill requests.',
          },
          {
            heading: '5. Contact for Corrections or Deletion',
            body: 'To update or remove any enquiry or submission details you provided, please contact the center directly at our shop address or via the Contact page.',
          },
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

      <section className="bg-[#12304A] text-white border-b border-[#1769AA]/30 py-10 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-300 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'mr' ? 'मुख्यपृष्ठावर परत जा' : 'Back to Homepage'}</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1769AA] text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {language === 'mr' ? 'गोपनीयता धोरण (Privacy Policy)' : 'Privacy Policy'}
            </h1>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{description}</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          {sections.map((section) => (
            <section key={section.heading} className="space-y-2 pb-5 border-b border-slate-100 last:border-b-0 last:pb-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#12304A]">
                {section.heading}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{section.body}</p>
            </section>
          ))}

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-slate-800 space-y-1">
              <p className="font-bold text-[#12304A]">
                {language === 'mr' ? config.marathiName : config.englishName}
              </p>
              <p>{t(config.address)}</p>
              {(config.phone || config.email) && (
                <p className="font-medium text-slate-700">
                  {config.phone ? `${config.phone}` : ''}
                  {config.phone && config.email ? ' · ' : ''}
                  {config.email ? `${config.email}` : ''}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#1769AA]" aria-hidden="true" />
              <span>
                {language === 'mr'
                  ? 'ग्राहकांसाठी कोणतेही लॉगिन किंवा नोंदणी आवश्यक नाही.'
                  : 'No customer login or registration required.'}
              </span>
            </span>
            <Link to="/contact" className="font-bold text-[#1769AA] hover:underline">
              {language === 'mr' ? 'संपर्क साधा →' : 'Contact Us →'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
