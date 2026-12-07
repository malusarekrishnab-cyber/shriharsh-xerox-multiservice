import {CheckCircle2, Mail} from 'lucide-react';
import React, {useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {subscribeNewsletter} from '../services/firestoreService';

export function NewsletterSignup() {
  const {language} = useLanguage();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleaned = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setErrorMsg(
        language === 'mr'
          ? 'कृपया वैध ईमेल पत्ता प्रविष्ट करा.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await subscribeNewsletter(cleaned, language);
      setSubscribedEmail(cleaned);
      setEmail('');
    } catch {
      setErrorMsg(
        language === 'mr'
          ? 'नोंदणी करताना अडचण आली. कृपया पुन्हा प्रयत्न करा.'
          : 'Could not subscribe right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Mail className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-white">
          {language === 'mr'
            ? 'शासकीय योजना व सेवा अद्यतने (Newsletter)'
            : 'Scheme & Service Updates'}
        </h3>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        {language === 'mr'
          ? 'नवीन शासकीय योजना, शेतकरी अर्ज मुदत व कार्यालयीन सेवा बदलांची माहिती ईमेलवर मिळवा.'
          : 'Subscribe for email updates on new government schemes, farmer deadlines, and office service changes.'}
      </p>

      {subscribedEmail ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-emerald-800 bg-emerald-950/60 p-3 text-xs text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {language === 'mr'
              ? `धन्यवाद! ${subscribedEmail} हा ईमेल अद्यतनांसाठी नोंदवला गेला आहे.`
              : `Subscribed! Updates will be sent to ${subscribedEmail}.`}
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="footer-newsletter-email" className="sr-only">
              {language === 'mr' ? 'ईमेल पत्ता' : 'Email address'}
            </label>
            <input
              id="footer-newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                language === 'mr' ? 'तुमचा ईमेल पत्ता...' : 'Enter your email...'
              }
              className="flex-1 min-w-0 px-3 py-2 min-h-[40px] text-xs sm:text-sm text-white bg-slate-900 border border-slate-700 rounded-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-600 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {submitting
                ? language === 'mr'
                  ? 'प्रतीक्षा...'
                  : 'Saving...'
                : language === 'mr'
                  ? 'सदस्य व्हा'
                  : 'Subscribe'}
            </button>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-red-400">
              {errorMsg}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
