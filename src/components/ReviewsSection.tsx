import {MessageSquarePlus, Star} from 'lucide-react';
import React, {useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {SERVICES} from '../data/services';
import {CustomerReview} from '../types';

const REVIEWS_STORAGE_KEY = 'shriharsh_genuine_reviews_v1';

function loadGenuineReviews(): CustomerReview[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ReviewsSection() {
  const {language, t, copy} = useLanguage();
  const [reviews, setReviews] = useState<CustomerReview[]>(() => loadGenuineReviews());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [village, setVillage] = useState('');
  const [serviceUsed, setServiceUsed] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) {
      setErrorMsg(
        language === 'mr'
          ? 'कृपया आपले नाव आणि अनुभव लिहा.'
          : 'Please enter your name and feedback.'
      );
      return;
    }

    const nextReview: CustomerReview = {
      id: `${Date.now()}`,
      customerName: customerName.trim(),
      village: village.trim(),
      serviceUsed: serviceUsed || t(SERVICES[0].name),
      rating,
      comment: comment.trim(),
      createdAt: new Date().toLocaleDateString(language === 'mr' ? 'mr-IN' : 'en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };

    const updated = [nextReview, ...reviews];
    setReviews(updated);
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }

    setCustomerName('');
    setVillage('');
    setServiceUsed('');
    setRating(5);
    setComment('');
    setErrorMsg('');
    setIsFormOpen(false);
    setSubmittedNotice(true);
  };

  return (
    <section id="reviews" className="py-16 sm:py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-orange-600">{copy.reviews.kicker}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 headline-balance">
              {copy.reviews.title}
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">{copy.reviews.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsFormOpen((prev) => !prev);
              setSubmittedNotice(false);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors self-start md:self-auto whitespace-nowrap cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            <span>{copy.reviews.addReviewBtn}</span>
          </button>
        </div>

        {submittedNotice && (
          <div
            role="status"
            className="mb-8 p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-sm font-medium"
          >
            {copy.reviews.submittedNotice}
          </div>
        )}

        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 p-6 sm:p-8 rounded-xl border border-slate-200 bg-slate-50 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900">
              {copy.reviews.formTitle}
            </h3>

            {errorMsg && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {errorMsg}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {copy.reviews.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {copy.reviews.villageLabel}
                </label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder={language === 'mr' ? 'उदा. कोठारा' : 'e.g. Kothara'}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {copy.reviews.serviceLabel}
                </label>
                <select
                  value={serviceUsed}
                  onChange={(e) => setServiceUsed(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="">
                    {language === 'mr' ? 'सेवा निवडा' : 'Select service'}
                  </option>
                  {SERVICES.map((svc) => (
                    <option key={svc.id} value={t(svc.name)}>
                      {t(svc.name)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                {copy.reviews.ratingLabel}
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} stars`}
                    className="p-1.5 rounded-md hover:bg-slate-200 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        value <= rating
                          ? 'fill-orange-500 text-orange-500'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {copy.reviews.commentLabel} *
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg cursor-pointer"
              >
                {copy.reviews.submitReview}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {copy.reviews.cancel}
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 sm:p-10 text-center max-w-2xl mx-auto">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {copy.reviews.emptyTitle}
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {copy.reviews.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'fill-orange-500 text-orange-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{review.comment}</p>
                </div>

                <div className="pt-3 border-t border-slate-200 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-slate-900">{review.customerName}</span>
                  {review.village && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{review.village}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{review.serviceUsed}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{review.createdAt}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
