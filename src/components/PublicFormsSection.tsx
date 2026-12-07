import {
  CheckCircle2,
  ClipboardList,
  FileUp,
  Loader2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {submitDynamicForm, uploadValidatedAsset} from '../services/firestoreService';
import {DynamicForm, FormSubmissionResponseItem} from '../types';

const SENSITIVE_PATTERN = /\b(aadhaar|aadhar|uidai|otp|password|pin)\b/i;

export function PublicFormsSection() {
  const {language, t} = useLanguage();
  const {forms} = useSiteData();
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<
    Record<string, {url: string; name: string}>
  >({});
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successId, setSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (forms.length > 0 && !forms.some((f) => f.id === selectedFormId)) {
      setSelectedFormId(forms[0].id);
    }
  }, [forms, selectedFormId]);

  if (forms.length === 0) {
    return null;
  }

  const activeForm: DynamicForm | undefined =
    forms.find((f) => f.id === selectedFormId) ?? forms[0];

  if (!activeForm) return null;

  const sortedFields = [...(activeForm.fields || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  const handleSelectForm = (id: string) => {
    setSelectedFormId(id);
    setFieldValues({});
    setUploadedFiles({});
    setErrorMsg('');
    setSuccessId(null);
  };

  const handleFileChange = async (fieldId: string, file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    setUploadingField(fieldId);
    try {
      const url = await uploadValidatedAsset(file, 'submissions');
      setUploadedFiles((prev) => ({
        ...prev,
        [fieldId]: {url, name: file.name},
      }));
      setFieldValues((prev) => ({...prev, [fieldId]: file.name}));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : language === 'mr'
            ? 'फाईल अपलोड करता आली नाही.'
            : 'Failed to upload file.'
      );
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessId(null);

    if (!customerName.trim()) {
      setErrorMsg(
        language === 'mr' ? 'कृपया आपले पूर्ण नाव भरा.' : 'Please enter your full name.'
      );
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg(
        language === 'mr'
          ? 'कृपया वैध १० अंकी मोबाईल नंबर भरा.'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }

    for (const field of sortedFields) {
      const val = (fieldValues[field.id] || '').trim();
      const uploaded = uploadedFiles[field.id];
      if (field.required) {
        if (field.type === 'file' && !uploaded) {
          setErrorMsg(
            language === 'mr'
              ? `कृपया "${t(field.label)}" साठी फाईल अपलोड करा.`
              : `Please upload a file for "${t(field.label)}".`
          );
          return;
        }
        if (field.type !== 'file' && !val) {
          setErrorMsg(
            language === 'mr'
              ? `कृपया "${t(field.label)}" भरा.`
              : `Please fill in "${t(field.label)}".`
          );
          return;
        }
      }
      if (SENSITIVE_PATTERN.test(val) && /\d{12}/.test(val.replace(/\s+/g, ''))) {
        setErrorMsg(
          language === 'mr'
            ? 'सुरक्षेसाठी कृपया येथे १२ अंकी आधार क्रमांक किंवा OTP टाकू नका.'
            : 'For your privacy, do not enter Aadhaar numbers or OTPs in online enquiry forms.'
        );
        return;
      }
    }

    const responses: FormSubmissionResponseItem[] = sortedFields.map((field) => ({
      fieldId: field.id,
      label: t(field.label),
      value: fieldValues[field.id] || '',
      ...(uploadedFiles[field.id]
        ? {
            fileUrl: uploadedFiles[field.id].url,
            fileName: uploadedFiles[field.id].name,
          }
        : {}),
    }));

    setSubmitting(true);
    try {
      const submissionId = await submitDynamicForm({
        formId: activeForm.id,
        formTitle: t(activeForm.title),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        responses,
      });
      setSuccessId(submissionId);
      setCustomerName('');
      setCustomerPhone('');
      setFieldValues({});
      setUploadedFiles({});
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : language === 'mr'
            ? 'फॉर्म सबमिट करताना त्रुटी आली.'
            : 'Failed to submit form. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="online-forms"
      aria-labelledby="online-forms-heading"
      className="py-16 sm:py-20 bg-white border-t border-slate-200"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-orange-600">
            {language === 'mr' ? 'ऑनलाइन अर्ज व नोंदणी' : 'Online Customer Forms'}
          </p>
          <h2
            id="online-forms-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 headline-balance"
          >
            {language === 'mr'
              ? 'सेवा विनंती व ऑनलाइन फॉर्म भरा'
              : 'Submit Service Enquiry Forms Online'}
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            {language === 'mr'
              ? 'दुकानदाराने उपलब्ध करून दिलेला योग्य फॉर्म निवडा आणि आवश्यक तपशील पाठवा.'
              : 'Choose an active service form below and submit your enquiry details directly to our counter desk.'}
          </p>
        </div>

        {/* Active Form Selector */}
        {forms.length > 1 && (
          <div
            role="tablist"
            aria-label="Active Online Forms"
            className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-xl border border-slate-200"
          >
            {forms.map((frm) => {
              const selected = frm.id === activeForm.id;
              return (
                <button
                  key={frm.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectForm(frm.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-blue-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-blue-800" aria-hidden="true" />
                  <span>{t(frm.title)}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-display text-xl font-bold text-slate-900">
              {t(activeForm.title)}
            </h3>
            {t(activeForm.description) && (
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                {t(activeForm.description)}
              </p>
            )}
          </div>

          {successId ? (
            <div className="p-6 rounded-xl border border-emerald-200 bg-emerald-50 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h4 className="font-display text-base font-bold text-emerald-950">
                    {language === 'mr'
                      ? 'तुमचा फॉर्म यशस्वीरित्या सादर झाला आहे!'
                      : 'Your form has been submitted successfully!'}
                  </h4>
                  <p className="text-sm text-emerald-900 mt-1">
                    {language === 'mr'
                      ? 'आमचा प्रतिनिधी तपशील तपासून लवकरच तुमच्याशी संपर्क साधेल.'
                      : 'Our shop desk has received your request and will contact you shortly.'}
                  </p>
                  <p className="text-xs font-mono text-emerald-800 mt-2 tabular-nums">
                    Submission ID: {successId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSuccessId(null)}
                className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-100 cursor-pointer"
              >
                {language === 'mr' ? 'नवीन फॉर्म भरा' : 'Submit Another Response'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-medium"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {language === 'mr' ? 'ग्राहकाचे पूर्ण नाव *' : 'Customer Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={language === 'mr' ? 'उदा. सुरेश पाटील' : 'e.g. Suresh Patil'}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {language === 'mr' ? 'मोबाईल नंबर *' : 'Mobile Number *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800 tabular-nums"
                  />
                </div>
              </div>

              {sortedFields.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                  {sortedFields.map((field) => {
                    const labelText = `${t(field.label)}${field.required ? ' *' : ''}`;
                    return (
                      <div
                        key={field.id}
                        className={field.type === 'file' ? 'sm:col-span-2' : ''}
                      >
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {labelText}
                        </label>

                        {field.type === 'dropdown' ? (
                          <select
                            required={field.required}
                            value={fieldValues[field.id] || ''}
                            onChange={(e) =>
                              setFieldValues((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                          >
                            <option value="">
                              {language === 'mr' ? 'पर्याय निवडा' : 'Select an option'}
                            </option>
                            {(field.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'file' ? (
                          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 space-y-2">
                            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer">
                              {uploadingField === field.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <FileUp className="w-4 h-4" />
                              )}
                              <span>
                                {uploadingField === field.id
                                  ? language === 'mr'
                                    ? 'अपलोड होत आहे...'
                                    : 'Uploading...'
                                  : language === 'mr'
                                    ? 'फाईल निवडा (JPG/PNG/WebP/PDF ≤ 3MB)'
                                    : 'Choose File (JPG/PNG/WebP/PDF ≤ 3MB)'}
                              </span>
                              <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.pdf"
                                className="sr-only"
                                onChange={(e) =>
                                  handleFileChange(field.id, e.target.files?.[0])
                                }
                              />
                            </label>
                            {uploadedFiles[field.id] && (
                              <p className="text-xs text-emerald-700 font-medium">
                                ✓ {uploadedFiles[field.id].name}
                              </p>
                            )}
                          </div>
                        ) : (
                          <input
                            type={
                              field.type === 'number'
                                ? 'number'
                                : field.type === 'date'
                                  ? 'date'
                                  : 'text'
                            }
                            required={field.required}
                            value={fieldValues[field.id] || ''}
                            onChange={(e) =>
                              setFieldValues((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-start gap-2 text-xs text-slate-600 pt-1">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  {language === 'mr'
                    ? 'सुरक्षा सूचना: कृपया ऑनलाइन फॉर्ममध्ये आधार क्रमांक, OTP किंवा पासवर्ड टाकू नका.'
                    : 'Privacy note: Do not enter Aadhaar numbers, OTPs, or passwords in online enquiry forms.'}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingField !== null}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {submitting
                    ? language === 'mr'
                      ? 'सादर होत आहे...'
                      : 'Submitting...'
                    : language === 'mr'
                      ? 'फॉर्म सादर करा'
                      : 'Submit Form'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
