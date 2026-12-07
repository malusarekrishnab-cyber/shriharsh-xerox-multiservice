import {
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Settings,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {
  sanitizePhoneForHref,
  sanitizeWhatsAppDigits,
} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {submitPublicEnquiry} from '../services/firestoreService';
import {EnquirySubmission} from '../types';
import {OperatingHours} from './OperatingHours';
import {ShopLocationMap} from './ShopLocationMap';

const ENQUIRY_STORAGE_KEY = 'shriharsh_enquiries_v1';

interface ContactEnquirySectionProps {
  preselectedService?: string;
}

export function ContactEnquirySection({
  preselectedService = '',
}: ContactEnquirySectionProps) {
  const {language, t, copy} = useLanguage();
  const {config, openSettings} = useBusinessConfig();
  const {services, content} = useSiteData();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [serviceName, setServiceName] = useState(preselectedService);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState<EnquirySubmission | null>(
    null
  );

  useEffect(() => {
    if (preselectedService) {
      setServiceName(preselectedService);
    }
  }, [preselectedService]);

  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);
  const phoneHref = sanitizePhoneForHref(config.phone);

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setFormError(
        language === 'mr' ? 'कृपया आपले पूर्ण नाव भरा.' : 'Please enter your full name.'
      );
      return false;
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setFormError(
        language === 'mr'
          ? 'कृपया वैध १० अंकी मोबाईल नंबर भरा.'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return false;
    }
    setFormError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const resolvedService =
      serviceName || (services[0] ? t(services[0].name) : 'General Enquiry');
    setSubmitting(true);
    setFormError('');

    try {
      const {id, referenceNumber} = await submitPublicEnquiry({
        name: name.trim(),
        phone: phone.trim(),
        village: village.trim(),
        serviceName: resolvedService,
        message: message.trim(),
      });

      const record: EnquirySubmission = {
        id: referenceNumber || id,
        referenceNumber,
        name: name.trim(),
        phone: phone.trim(),
        village: village.trim(),
        serviceName: resolvedService,
        message: message.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      try {
        const existingRaw = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const next = Array.isArray(existing) ? [record, ...existing] : [record];
        window.localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }

      setSubmittedEnquiry(record);
      setName('');
      setPhone('');
      setVillage('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : language === 'mr'
            ? 'चौकशी पाठवताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.'
            : 'Failed to submit enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendWhatsApp = () => {
    if (!waDigits) {
      openSettings();
      return;
    }
    if (!validateForm()) return;

    const text =
      language === 'mr'
        ? `नमस्कार, माझे नाव ${name.trim()} (${village.trim() || 'कोठारा परिसर'}) आहे. मोबाईल: ${phone.trim()}. सेवा: ${serviceName || 'सामान्य चौकशी'}. संदेश: ${message.trim() || '-'}`
        : `Hello, my name is ${name.trim()} (${village.trim() || 'Kothara area'}). Phone: ${phone.trim()}. Service: ${serviceName || 'General Enquiry'}. Message: ${message.trim() || '-'}`;

    window.open(
      `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const activeSocials = [
    {label: 'Facebook', url: config.socialLinks.facebook},
    {label: 'Instagram', url: config.socialLinks.instagram},
    {label: 'YouTube', url: config.socialLinks.youtube},
  ].filter((item) => Boolean(item.url));

  return (
    <section id="contact" className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-orange-600">{copy.contact.kicker}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 headline-balance">
            {t(content.contactSectionTitle) || copy.contact.title}
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            {t(content.contactSectionSubtitle) || copy.contact.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Business Details + Opening Hours + Google Maps */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {language === 'mr' ? config.marathiName : config.englishName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {language === 'mr' ? config.englishName : config.marathiName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openSettings}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.contact.configureShopBtn}</span>
                </button>
              </div>

              <dl className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-800 shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">
                      {copy.contact.addressLabel}
                    </dt>
                    <dd className="text-slate-900 mt-0.5">{t(config.address)}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-blue-800 shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">
                      {copy.contact.phoneLabel}
                    </dt>
                    <dd className="mt-0.5">
                      {config.phone ? (
                        <a
                          href={`tel:${phoneHref}`}
                          className="font-semibold text-blue-800 hover:underline tabular-nums"
                        >
                          {config.phone}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={openSettings}
                          className="text-slate-500 hover:text-blue-800 underline underline-offset-2 cursor-pointer"
                        >
                          {copy.contact.notConfigured}
                        </button>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-blue-800 shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">
                      {copy.contact.whatsappLabel}
                    </dt>
                    <dd className="mt-0.5">
                      {waDigits ? (
                        <a
                          href={`https://wa.me/${waDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-emerald-700 hover:underline tabular-nums"
                        >
                          {config.whatsappNumber}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={openSettings}
                          className="text-slate-500 hover:text-blue-800 underline underline-offset-2 cursor-pointer"
                        >
                          {copy.contact.notConfigured}
                        </button>
                      )}
                    </dd>
                  </div>
                </div>

                {config.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-blue-800 shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">
                        {copy.contact.emailLabel}
                      </dt>
                      <dd className="mt-0.5">
                        <a
                          href={`mailto:${config.email}`}
                          className="text-blue-800 hover:underline"
                        >
                          {config.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100">
                  <OperatingHours variant="light" />
                </div>
              </dl>

              {activeSocials.length > 0 && (
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-semibold text-slate-500">
                    {copy.contact.socialLabel}:
                  </span>
                  {activeSocials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-blue-800 hover:underline"
                    >
                      {soc.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <ShopLocationMap />
          </div>

          {/* Right Column: Customer Enquiry Form */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-slate-900">
              {copy.contact.formTitle}
            </h3>
            <p className="text-sm text-slate-600 mt-1">{copy.contact.formSubtitle}</p>

            {submittedEnquiry ? (
              <div className="mt-6 p-6 rounded-xl border border-emerald-200 bg-emerald-50 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="font-display text-base font-bold text-emerald-950">
                      {copy.contact.formSuccessTitle}
                    </h4>
                    <p className="text-sm text-emerald-900 mt-1">
                      {copy.contact.formSuccessBody}
                    </p>
                    <p className="text-xs font-mono text-emerald-800 mt-2 tabular-nums">
                      Ref: {submittedEnquiry.referenceNumber || submittedEnquiry.id} ·{' '}
                      {submittedEnquiry.serviceName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedEnquiry(null)}
                  className="px-4 py-2 text-sm font-semibold text-emerald-950 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-100 cursor-pointer"
                >
                  {copy.contact.newEnquiryBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {formError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-medium"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {copy.contact.nameField} *
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {copy.contact.phoneField} *
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enquiry-village"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {copy.contact.villageField}
                    </label>
                    <input
                      id="enquiry-village"
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder={
                        language === 'mr' ? 'उदा. कोठारा, भोकरद' : 'e.g. Kothara, Bhokarad'
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-service"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {copy.contact.serviceField}
                    </label>
                    <select
                      id="enquiry-service"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-800"
                    >
                      <option value="">
                        {language === 'mr' ? 'सेवा निवडा' : 'Select a service'}
                      </option>
                      {services.map((svc) => (
                        <option key={svc.id} value={t(svc.name)}>
                          {t(svc.name)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {copy.contact.messageField}
                  </label>
                  <textarea
                    id="enquiry-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      language === 'mr'
                        ? 'कागदपत्रे किंवा कामाबद्दल आपली शंका लिहा...'
                        : 'Write your question or service details...'
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {submitting
                        ? language === 'mr'
                          ? 'पाठवत आहे...'
                          : 'Submitting...'
                        : copy.contact.submitBtn}
                    </span>
                  </button>

                  {waDigits && (
                    <button
                      type="button"
                      onClick={handleSendWhatsApp}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-emerald-900 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.contact.sendWhatsappBtn}</span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
