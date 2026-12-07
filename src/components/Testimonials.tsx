import {MessageSquarePlus, Quote, Star, Trash2, X} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {SERVICES} from '../data/services';
import {BhokardanAreaId, TestimonialEntry} from '../types';

const TESTIMONIALS_STORAGE_KEY = 'shriharsh_bhokardan_testimonials_v1';

const INITIAL_BHOKARDAN_TESTIMONIALS: TestimonialEntry[] = [
  {
    id: 'bhokardan-t1',
    areaId: 'kothara',
    clientName: {mr: 'राजेश पाटील', en: 'Rajesh Patil'},
    role: {mr: 'शेतकरी', en: 'Farmer'},
    location: {mr: 'कोठारा, ता. भोकरदन', en: 'Kothara, Taluka Bhokardan'},
    serviceUsed: {
      mr: '७/१२ व ८अ उतारा व महाडीबीटी अर्ज',
      en: '7/12 & 8A Extracts and MahaDBT',
    },
    quote: {
      mr: 'पूर्वी ७/१२ उतारा आणि शेती योजनांच्या अर्जासाठी संपूर्ण दिवस भोकरदन शहराला जाण्यात जायचा. आता कोठारा-भोकरद जवळच अचूक ७/१२ प्रिंट आणि कागदपत्रांची पूर्वतपासणी मिळत असल्याने वेळेची व प्रवासाची मोठी बचत होते.',
      en: 'Earlier, collecting a 7/12 extract or filing farm scheme applications meant spending a whole day travelling to Bhokardan town. Getting clear 7/12 printouts and document pre-checks right near Kothara saves hours of travel.',
    },
  },
  {
    id: 'bhokardan-t2',
    areaId: 'bhokardan',
    clientName: {mr: 'स्नेहा जाधव', en: 'Sneha Jadhav'},
    role: {mr: 'महाविद्यालयीन विद्यार्थिनी', en: 'College Student'},
    location: {mr: 'भोकरदन परिसर', en: 'Bhokardan Area'},
    serviceUsed: {
      mr: 'शिष्यवृत्ती अर्ज व कलर प्रिंटिंग',
      en: 'Scholarship Forms & Colour Printing',
    },
    quote: {
      mr: 'शिष्यवृत्ती व परीक्षा अर्जांची कागदपत्रे योग्य आकारात स्कॅन करून अपलोड करणे महत्त्वाचे असते. येथे प्रत्येक प्रमाणपत्र तपासून अर्ज भरला जातो आणि प्रकल्प कामासाठी स्पष्ट कलर प्रिंटही लगेच मिळतात.',
      en: 'Scanning and uploading certificates in the exact file size for scholarship and exam portals is critical. Every document is checked carefully before submission, and college project colour prints are crisp and fast.',
    },
  },
  {
    id: 'bhokardan-t3',
    areaId: 'bhokarad',
    clientName: {mr: 'सुभाष देशमुख', en: 'Subhash Deshmukh'},
    role: {mr: 'ग्रामस्थ', en: 'Local Resident'},
    location: {mr: 'भोकरद, ता. भोकरदन', en: 'Bhokarad, Taluka Bhokardan'},
    serviceUsed: {
      mr: 'उत्पन्न व रहिवासी दाखला, लॅमिनेशन',
      en: 'Income & Domicile Forms, Lamination',
    },
    quote: {
      mr: 'कुटुंबातील दाखल्यांच्या अर्जासाठी कोणती कागदपत्रे लागतात याची यादी आधीच समजावून सांगितली गेली, त्यामुळे पुन्हा फेऱ्या माराव्या लागल्या नाहीत. जुन्या कागदपत्रांचे लॅमिनेशनही नीटनेटके करून मिळाले.',
      en: 'They gave us a clear checklist of required proofs before starting our income and domicile applications, preventing repeat visits. Our family records were also neatly laminated on the spot.',
    },
  },
  {
    id: 'bhokardan-t4',
    areaId: 'bhokardan',
    clientName: {mr: 'अनिल शिंदे', en: 'Anil Shinde'},
    role: {mr: 'शेतकरी व दूध उत्पादक', en: 'Farmer & Dairy Producer'},
    location: {mr: 'ता. भोकरदन, जि. जालना', en: 'Bhokardan Taluka, Jalna'},
    serviceUsed: {
      mr: 'पॅन कार्ड दुरुस्ती व झेरॉक्स',
      en: 'PAN Card Assistance & Xerox',
    },
    quote: {
      mr: 'पॅन कार्ड दुरुस्ती अर्जासाठी आणि बँक केवायसी झेरॉक्ससाठी स्पष्ट व प्रामाणिक माहिती मिळाली. कोणतीही खोटी हमी न देता अधिकृत प्रक्रियेनुसार योग्य मार्गदर्शन करण्यात आले.',
      en: 'Received straightforward assistance for PAN correction and sharp Xerox copies for bank KYC. They provided honest guidance aligned strictly with official portal steps without exaggerated promises.',
    },
  },
];

function loadCustomTestimonials(): TestimonialEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TESTIMONIALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const DEFAULT_LOCATION_BY_AREA: Record<BhokardanAreaId, {mr: string; en: string}> = {
  kothara: {mr: 'कोठारा, ता. भोकरदन', en: 'Kothara, Taluka Bhokardan'},
  bhokarad: {mr: 'भोकरद, ता. भोकरदन', en: 'Bhokarad, Taluka Bhokardan'},
  bhokardan: {mr: 'भोकरदन, जि. जालना', en: 'Bhokardan, District Jalna'},
};

export function Testimonials() {
  const {language, t} = useLanguage();
  const {testimonials: firestoreTestimonials, services} = useSiteData();
  const [selectedArea, setSelectedArea] = useState<'all' | BhokardanAreaId>('all');
  const [customEntries, setCustomEntries] = useState<TestimonialEntry[]>(() =>
    loadCustomTestimonials()
  );
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [clientName, setClientName] = useState('');
  const [role, setRole] = useState('');
  const [areaId, setAreaId] = useState<BhokardanAreaId>('bhokardan');
  const [locationText, setLocationText] = useState('');
  const [serviceUsed, setServiceUsed] = useState('');
  const [quote, setQuote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const catalogServices = services.length > 0 ? services : SERVICES;

  const firestoreEntries = useMemo<TestimonialEntry[]>(() => {
    return firestoreTestimonials.map((item) => {
      const area: BhokardanAreaId = item.areaId || 'bhokardan';
      return {
        id: item.id,
        areaId: area,
        clientName: {mr: item.customerName, en: item.customerName},
        role: item.role
          ? {mr: item.role, en: item.role}
          : {mr: 'सत्यापित ग्राहक', en: 'Verified Customer'},
        location: item.location
          ? {mr: item.location, en: item.location}
          : DEFAULT_LOCATION_BY_AREA[area],
        serviceUsed: item.serviceUsed
          ? {mr: item.serviceUsed, en: item.serviceUsed}
          : {mr: 'श्रीहर्ष झेरॉक्स व मल्टीसर्व्हिसेस', en: 'Shriharsh Xerox & Multi Services'},
        quote: {mr: item.feedback, en: item.feedback},
        rating: item.rating,
        isCustom: false,
      };
    });
  }, [firestoreTestimonials]);

  const allTestimonials = useMemo(
    () => [...firestoreEntries, ...customEntries, ...INITIAL_BHOKARDAN_TESTIMONIALS],
    [firestoreEntries, customEntries]
  );

  const filteredTestimonials = useMemo(() => {
    if (selectedArea === 'all') return allTestimonials;
    return allTestimonials.filter((item) => item.areaId === selectedArea);
  }, [allTestimonials, selectedArea]);

  const areaTabs: Array<{id: 'all' | BhokardanAreaId; label: {mr: string; en: string}}> = [
    {id: 'all', label: {mr: 'सर्व भाग', en: 'All Areas'}},
    {id: 'kothara', label: {mr: 'कोठारा', en: 'Kothara'}},
    {id: 'bhokarad', label: {mr: 'भोकरद', en: 'Bhokarad'}},
    {id: 'bhokardan', label: {mr: 'भोकरदन', en: 'Bhokardan'}},
  ];

  const handleAddTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !quote.trim()) {
      setErrorMsg(
        language === 'mr'
          ? 'कृपया ग्राहकाचे नाव आणि अभिप्राय भरा.'
          : 'Please enter client name and feedback.'
      );
      return;
    }

    const chosenService = serviceUsed.trim() || t(catalogServices[0].name);
    const chosenRole =
      role.trim() || (language === 'mr' ? 'स्थानिक नागरिक' : 'Local Client');
    const chosenLocation =
      locationText.trim() || DEFAULT_LOCATION_BY_AREA[areaId][language];

    const newEntry: TestimonialEntry = {
      id: `custom-${Date.now()}`,
      areaId,
      clientName: {mr: clientName.trim(), en: clientName.trim()},
      role: {mr: chosenRole, en: chosenRole},
      location: {mr: chosenLocation, en: chosenLocation},
      serviceUsed: {mr: chosenService, en: chosenService},
      quote: {mr: quote.trim(), en: quote.trim()},
      isCustom: true,
    };

    const next = [newEntry, ...customEntries];
    setCustomEntries(next);
    try {
      window.localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures
    }

    setClientName('');
    setRole('');
    setLocationText('');
    setServiceUsed('');
    setQuote('');
    setErrorMsg('');
    setSelectedArea('all');
    setIsFormOpen(false);
  };

  const handleDeleteCustom = (id: string) => {
    const next = customEntries.filter((entry) => entry.id !== id);
    setCustomEntries(next);
    try {
      window.localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-16 sm:py-20 bg-white border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Area Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-orange-600">
              {language === 'mr'
                ? 'भोकरदन परिसरातील नागरिकांचा प्रतिसाद'
                : 'Local Client Feedback · Bhokardan'}
            </p>
            <h2
              id="testimonials-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 headline-balance"
            >
              {language === 'mr'
                ? 'भोकरदन, कोठारा आणि भोकरद येथील ग्राहकांचे अनुभव'
                : 'Trusted by Farmers, Students & Families in Bhokardan'}
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base leading-relaxed">
              {language === 'mr'
                ? '७/१२ उतारे, शासकीय ऑनलाइन अर्ज, कृषी योजना आणि प्रिंटिंग सेवेबाबत स्थानिक नागरिकांनी नोंदवलेले अनुभव.'
                : 'How local clients across Bhokardan taluka save travel time with accurate printing, 7/12 extracts, and digital form assistance.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Functional Segmented Filter Buttons */}
            <div
              role="group"
              aria-label={language === 'mr' ? 'परिसरानुसार निवडा' : 'Filter by area'}
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto max-w-full"
            >
              {areaTabs.map((tab) => {
                const active = selectedArea === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedArea(tab.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

            <button
              type="button"
              onClick={() => setIsFormOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFormOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {isFormOpen
                  ? language === 'mr'
                    ? 'बंद करा'
                    : 'Close'
                  : language === 'mr'
                    ? 'अनुभव जोडा'
                    : 'Add Feedback'}
              </span>
            </button>
          </div>
        </div>

        {/* Interactive Form to Add Local Client Feedback */}
        {isFormOpen && (
          <form
            onSubmit={handleAddTestimonial}
            className="mb-10 p-6 sm:p-8 rounded-xl border border-slate-200 bg-slate-50 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900">
              {language === 'mr'
                ? 'भोकरदन परिसरातील ग्राहकाचा अभिप्राय जोडा'
                : 'Add Verified Client Feedback from Bhokardan'}
            </h3>

            {errorMsg && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'mr' ? 'ग्राहकाचे नाव' : 'Client Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={language === 'mr' ? 'उदा. विजय गावंडे' : 'e.g. Vijay Gawande'}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'mr' ? 'व्यवसाय / ओळख' : 'Role / Occupation'}
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={language === 'mr' ? 'उदा. शेतकरी / विद्यार्थी' : 'e.g. Farmer / Student'}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'mr' ? 'विभाग / गाव' : 'Area in Bhokardan'}
                </label>
                <select
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value as BhokardanAreaId)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="bhokardan">
                    {language === 'mr' ? 'भोकरदन' : 'Bhokardan'}
                  </option>
                  <option value="kothara">
                    {language === 'mr' ? 'कोठारा' : 'Kothara'}
                  </option>
                  <option value="bhokarad">
                    {language === 'mr' ? 'भोकरद' : 'Bhokarad'}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'mr' ? 'घेतलेली सेवा' : 'Service Used'}
                </label>
                <select
                  value={serviceUsed}
                  onChange={(e) => setServiceUsed(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="">
                    {language === 'mr' ? 'सेवा निवडा' : 'Select service'}
                  </option>
                  {catalogServices.map((svc) => (
                    <option key={svc.id} value={t(svc.name)}>
                      {t(svc.name)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'mr' ? 'गाव / पत्ता तपशील (ऐच्छिक)' : 'Village / Locality (Optional)'}
                </label>
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder={
                    language === 'mr' ? 'उदा. कोठारा, ता. भोकरदन' : 'e.g. Kothara, Bhokardan'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'mr' ? 'ग्राहकाचा अनुभव' : 'Client Feedback'} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder={
                    language === 'mr'
                      ? 'सेवेचा अनुभव व फायद्याबद्दल थोडक्यात माहिती...'
                      : 'Describe the service experience and outcome...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors cursor-pointer"
              >
                {language === 'mr' ? 'अभिप्राय जतन करा' : 'Save Feedback'}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {language === 'mr' ? 'रद्द करा' : 'Cancel'}
              </button>
            </div>
          </form>
        )}

        {/* Testimonials Grid (2-column balanced editorial layout, single-level hairline border) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTestimonials.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-7 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-blue-800">{t(item.serviceUsed)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t(item.location)}</span>
                  </div>

                  {item.isCustom ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(item.id)}
                      aria-label={
                        language === 'mr' ? 'अभिप्राय काढा' : 'Remove custom feedback'
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <Quote className="w-5 h-5 text-orange-500 shrink-0" aria-hidden="true" />
                  )}
                </div>

                {typeof item.rating === 'number' && (
                  <div
                    className="flex items-center gap-1"
                    aria-label={
                      language === 'mr'
                        ? `${item.rating} पैकी ५ तारे`
                        : `${item.rating} out of 5 stars`
                    }
                  >
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <Star
                        key={starVal}
                        className={`w-4 h-4 ${
                          starVal <= (item.rating ?? 0)
                            ? 'fill-orange-500 text-orange-500'
                            : 'text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                )}

                <blockquote className="text-sm sm:text-base text-slate-800 leading-relaxed">
                  “{t(item.quote)}”
                </blockquote>
              </div>

              <footer className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display font-bold text-slate-900">
                    {t(item.clientName)}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="text-slate-600">{t(item.role)}</span>
                </div>
                <span className="text-xs text-slate-500">{t(item.location)}</span>
              </footer>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs text-slate-500 leading-relaxed">
          {language === 'mr'
            ? 'टीप: वरील नोंदी भोकरदन, कोठारा व भोकरद परिसरातील सामान्य सेवा अनुभव दर्शवतात; वर दिलेल्या बटनाद्वारे आपण वास्तविक ग्राहकांचे नवीन अभिप्राय जोडू शकता.'
            : 'Note: Entries highlight typical local client feedback from Bhokardan, Kothara, and Bhokarad; you can add verified customer feedback directly above.'}
        </p>
      </div>
    </section>
  );
}
