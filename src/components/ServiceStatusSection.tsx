import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  Loader2,
  Lock,
  MessageCircle,
  PackageCheck,
  Search,
  Send,
} from 'lucide-react';
import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {sanitizeWhatsAppDigits} from '../config/businessConfig';
import {useAuth} from '../context/AuthContext';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {fetchServiceTrackingByRef} from '../services/firestoreService';
import {
  EnquirySubmission,
  ServiceApplicationRecord,
  ServiceStatusStage,
} from '../types';

const ENQUIRY_STORAGE_KEY = 'shriharsh_enquiries_v1';

const STAGE_ORDER: ServiceStatusStage[] = [
  'received',
  'document-check',
  'portal-submitted',
  'ready-for-pickup',
];

const STAGE_META: Record<
  ServiceStatusStage,
  {
    label: {mr: string; en: string};
    shortLabel: {mr: string; en: string};
  }
> = {
  received: {
    label: {mr: 'अर्ज प्राप्त झाला', en: 'Request Received'},
    shortLabel: {mr: 'प्राप्त', en: 'Received'},
  },
  'document-check': {
    label: {mr: 'कागदपत्र तपासणी सुरू', en: 'Document Verification'},
    shortLabel: {mr: 'तपासणी', en: 'Docs Check'},
  },
  'portal-submitted': {
    label: {mr: 'ऑनलाइन पोर्टलवर सादर', en: 'Submitted on Portal'},
    shortLabel: {mr: 'ऑनलाइन सादर', en: 'Submitted'},
  },
  'ready-for-pickup': {
    label: {mr: 'प्रत / काम तयार आहे', en: 'Ready for Collection'},
    shortLabel: {mr: 'तयार', en: 'Ready'},
  },
};

const SAMPLE_RECORDS: ServiceApplicationRecord[] = [
  {
    referenceNumber: 'SHX-PAN-101',
    applicantName: 'R. Patil (Sample)',
    serviceName: {mr: 'पॅन कार्ड सेवा', en: 'PAN Card Services'},
    stage: 'portal-submitted',
    updatedAt: '2026-11-14',
    remarks: {
      mr: 'नमुना नोंद: पॅन अर्ज ऑनलाइन सादर केला आहे; प्रक्रियेची पावती तयार आहे.',
      en: 'Sample record: PAN application submitted online; acknowledgement receipt is available at the shop.',
    },
    source: 'sample',
  },
  {
    referenceNumber: 'SHX-712-204',
    applicantName: 'S. Deshmukh (Sample)',
    serviceName: {mr: '७/१२ उतारा (Satbara Extract)', en: '7/12 Extract (Satbara)'},
    stage: 'ready-for-pickup',
    updatedAt: '2026-11-14',
    remarks: {
      mr: 'नमुना नोंद: डिजिटल स्वाक्षरीकृत ७/१२ उतारा प्रिंट करून दुकानात संकलनासाठी तयार आहे.',
      en: 'Sample record: Digitally signed 7/12 extract is printed and ready for pickup at our desk.',
    },
    source: 'sample',
  },
  {
    referenceNumber: 'SHX-INC-309',
    applicantName: 'A. Jadhav (Sample)',
    serviceName: {mr: 'उत्पन्नाचा दाखला अर्ज', en: 'Income Certificate Application'},
    stage: 'document-check',
    updatedAt: '2026-11-13',
    remarks: {
      mr: 'नमुना नोंद: रेशन कार्ड व स्वयंघोषणापत्राची तपासणी सुरू आहे.',
      en: 'Sample record: Verifying Ration Card and income declaration before online portal upload.',
    },
    source: 'sample',
  },
];

function findLocalEnquiryFallback(refNo: string): ServiceApplicationRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EnquirySubmission[];
    if (!Array.isArray(parsed)) return null;
    const found = parsed.find(
      (i) => (i.referenceNumber || i.id).toUpperCase() === refNo.toUpperCase()
    );
    if (!found) return null;
    return {
      referenceNumber: found.referenceNumber || found.id,
      applicantName: found.name,
      serviceName: {mr: found.serviceName, en: found.serviceName},
      stage: 'received',
      updatedAt: found.createdAt.slice(0, 10),
      remarks: {
        mr: 'आपली ऑनलाइन चौकशी प्राप्त झाली आहे. कागदपत्र तपासणीसाठी केंद्रावर संपर्क साधा.',
        en: 'Enquiry received. Visit the center desk with required documents to proceed.',
      },
      source: 'enquiry',
    };
  } catch {
    return null;
  }
}

export function ServiceStatusSection() {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {isAuthorizedAdmin} = useAuth();
  const [queryInput, setQueryInput] = useState('');
  const [searchedRef, setSearchedRef] = useState('');
  const [matchedRecord, setMatchedRecord] = useState<ServiceApplicationRecord | null>(null);
  const [searching, setSearching] = useState(false);

  const performLookup = async (rawRef: string) => {
    const normalized = rawRef.trim().toUpperCase();
    setSearchedRef(normalized);
    if (!normalized) {
      setMatchedRecord(null);
      return;
    }

    setSearching(true);
    try {
      const firestoreDoc = await fetchServiceTrackingByRef(normalized);
      if (firestoreDoc) {
        let updatedStr = new Date().toISOString().slice(0, 10);
        if (
          firestoreDoc.updatedAt &&
          typeof firestoreDoc.updatedAt === 'object' &&
          'toDate' in firestoreDoc.updatedAt
        ) {
          updatedStr = (firestoreDoc.updatedAt as {toDate: () => Date})
            .toDate()
            .toISOString()
            .slice(0, 10);
        }
        setMatchedRecord({
          referenceNumber: firestoreDoc.referenceNumber || normalized,
          applicantName: firestoreDoc.applicantLabel || 'Client',
          serviceName: firestoreDoc.serviceName || {mr: '-', en: '-'},
          stage: (firestoreDoc.stage as ServiceStatusStage) || 'received',
          updatedAt: updatedStr,
          remarks: firestoreDoc.remarks || {mr: '', en: ''},
          source: 'shop',
        });
        return;
      }
    } catch {
      // Fallback safely to samples or local record
    } finally {
      setSearching(false);
    }

    const sampleMatch = SAMPLE_RECORDS.find(
      (r) => r.referenceNumber.toUpperCase() === normalized
    );
    if (sampleMatch) {
      setMatchedRecord(sampleMatch);
      return;
    }

    const localMatch = findLocalEnquiryFallback(normalized);
    setMatchedRecord(localMatch);
  };

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(queryInput);
  };

  const handleTrySample = (refNo: string) => {
    setQueryInput(refNo);
    void performLookup(refNo);
  };

  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);
  const currentStageIdx = matchedRecord
    ? STAGE_ORDER.indexOf(matchedRecord.stage)
    : -1;

  const getStageIcon = (stage: ServiceStatusStage) => {
    switch (stage) {
      case 'received':
        return ClipboardCheck;
      case 'document-check':
        return FileSearch;
      case 'portal-submitted':
        return Send;
      case 'ready-for-pickup':
        return PackageCheck;
    }
  };

  return (
    <section
      id="service-status"
      aria-labelledby="service-status-heading"
      className="py-16 sm:py-20 bg-white border-t border-slate-200"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-orange-600">
              {language === 'mr' ? 'अर्ज व सेवा स्थिती' : 'Application Progress Tracker'}
            </p>
            <h2
              id="service-status-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 headline-balance"
            >
              {language === 'mr'
                ? 'तुमच्या अर्जाची सद्यस्थिती तपासा'
                : 'Check Your Service Status'}
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base leading-relaxed">
              {language === 'mr'
                ? 'पॅन कार्ड, ७/१२ उतारा, दाखले किंवा ऑनलाइन चौकशीचा संदर्भ क्रमांक टाकून अर्जाची प्रगती पहा.'
                : 'Enter your application or enquiry reference number to check live progress for PAN card, 7/12, or certificate requests.'}
            </p>
          </div>

          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isAuthorizedAdmin
                ? language === 'mr'
                  ? 'अ‍ॅडमिन डॅशबोर्डमध्ये स्थिती अद्ययावत करा'
                  : 'Manage Status in Admin'
                : language === 'mr'
                  ? 'अ‍ॅडमिन लॉगिन'
                  : 'Admin Status Portal'}
            </span>
          </Link>
        </div>

        {/* Search / Reference Lookup Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-5">
          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="service-ref-input" className="sr-only">
                {language === 'mr'
                  ? 'अर्ज संदर्भ क्रमांक प्रविष्ट करा'
                  : 'Enter application reference number'}
              </label>
              <input
                id="service-ref-input"
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder={
                  language === 'mr'
                    ? 'संदर्भ क्रमांक टाका (उदा. SHX-PAN-101 किंवा ENQ-...)'
                    : 'Enter reference number (e.g. SHX-PAN-101 or ENQ-...)'
                }
                className="w-full pl-10 pr-4 py-3 min-h-[44px] text-sm font-mono uppercase bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {searching ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{language === 'mr' ? 'स्थिती तपासा' : 'Check Status'}</span>
            </button>
          </form>

          {/* Sample Reference Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-medium">
              {language === 'mr' ? 'नमुना तपासणी:' : 'Try sample IDs:'}
            </span>
            {SAMPLE_RECORDS.map((sample) => (
              <button
                key={sample.referenceNumber}
                type="button"
                onClick={() => handleTrySample(sample.referenceNumber)}
                className={`px-2.5 py-1.5 font-mono text-xs rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  searchedRef.toUpperCase() === sample.referenceNumber
                    ? 'bg-blue-800 text-white border-blue-800'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400 hover:text-blue-900'
                }`}
              >
                {sample.referenceNumber}
              </button>
            ))}
          </div>

          {searchedRef && !searching && matchedRecord && (
            <div className="pt-5 border-t border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-blue-900 tabular-nums">
                      {matchedRecord.referenceNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t(matchedRecord.serviceName)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {language === 'mr' ? 'अद्यतन:' : 'Updated:'} {matchedRecord.updatedAt}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {matchedRecord.applicantName}
                  </h3>
                </div>

                <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>{t(STAGE_META[matchedRecord.stage].label)}</span>
                </div>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {STAGE_ORDER.map((stageKey, index) => {
                  const completed = index <= currentStageIdx;
                  const isCurrent = index === currentStageIdx;
                  const StageIcon = getStageIcon(stageKey);
                  return (
                    <li
                      key={stageKey}
                      className={`rounded-lg border p-3.5 flex items-start gap-3 ${
                        isCurrent
                          ? 'bg-white border-blue-600'
                          : completed
                            ? 'bg-white border-slate-200'
                            : 'bg-slate-100/70 border-slate-200 text-slate-400'
                      }`}
                    >
                      <StageIcon
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          completed ? 'text-blue-800' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono tabular-nums text-slate-500">
                          0{index + 1}
                        </p>
                        <p
                          className={`text-xs sm:text-sm font-semibold ${
                            completed ? 'text-slate-900' : 'text-slate-500'
                          }`}
                        >
                          {t(STAGE_META[stageKey].shortLabel)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className="text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-4 leading-relaxed">
                {t(matchedRecord.remarks)}
              </p>
            </div>
          )}

          {searchedRef && !searching && !matchedRecord && (
            <div className="pt-5 border-t border-slate-200 space-y-3">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {language === 'mr'
                      ? `संदर्भ क्रमांक "${searchedRef}" ची नोंद आढळली नाही`
                      : `No record found for reference "${searchedRef}"`}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {language === 'mr'
                      ? 'कृपया पावतीवरील क्रमांक पुन्हा तपासा किंवा मदतीसाठी केंद्राशी संपर्क साधा.'
                      : 'Please double-check your slip reference number or contact the center desk for updates.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pl-8">
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                      language === 'mr'
                        ? `नमस्कार, मला माझ्या अर्जाची (संदर्भ: ${searchedRef}) स्थिती जाणून घ्यायची आहे.`
                        : `Hello, I would like to check the status of my service request (Ref: ${searchedRef}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {language === 'mr'
                        ? 'WhatsApp वर स्थिती विचारा'
                        : 'Ask Status on WhatsApp'}
                    </span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('contact');
                    el?.scrollIntoView({behavior: 'smooth'});
                  }}
                  className="px-4 py-2 text-xs font-semibold text-blue-900 bg-white border border-slate-300 hover:border-blue-400 rounded-lg transition-colors cursor-pointer"
                >
                  {language === 'mr' ? 'संपर्क फॉर्मकडे जा' : 'Contact Shop Desk'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
