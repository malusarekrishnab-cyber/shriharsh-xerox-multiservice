import {Loader2, MessageSquarePlus, Star} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {saveTestimonial} from '../../services/firestoreService';
import {BhokardanAreaId, TestimonialRecord} from '../../types';

interface AddTestimonialFormProps {
  editingItem?: TestimonialRecord | null;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onCancelEdit?: () => void;
}

export function AddTestimonialForm({
  editingItem = null,
  onSuccess,
  onError,
  onCancelEdit,
}: AddTestimonialFormProps) {
  const {allServices} = useSiteData();

  const [customerName, setCustomerName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [areaId, setAreaId] = useState<BhokardanAreaId>('bhokardan');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [serviceUsed, setServiceUsed] = useState('');
  const [active, setActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setCustomerName(editingItem.customerName);
      setFeedback(editingItem.feedback);
      setRating(editingItem.rating);
      setAreaId(editingItem.areaId || 'bhokardan');
      setRole(editingItem.role || '');
      setLocation(editingItem.location || '');
      setServiceUsed(editingItem.serviceUsed || '');
      setActive(editingItem.active !== false);
    } else {
      setCustomerName('');
      setFeedback('');
      setRating(5);
      setAreaId('bhokardan');
      setRole('');
      setLocation('');
      setServiceUsed('');
      setActive(true);
    }
  }, [editingItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      onError('Please enter the customer name.');
      return;
    }
    if (feedback.trim().length < 3) {
      onError('Please enter customer feedback content (at least 3 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const isNew = !editingItem;
      await saveTestimonial(
        {
          ...(editingItem ? {id: editingItem.id} : {}),
          customerName: customerName.trim(),
          feedback: feedback.trim(),
          rating,
          areaId,
          role: role.trim(),
          location: location.trim(),
          serviceUsed: serviceUsed.trim(),
          active,
        },
        isNew
      );

      if (isNew) {
        setCustomerName('');
        setFeedback('');
        setRating(5);
        setRole('');
        setLocation('');
        setServiceUsed('');
        setActive(true);
        onSuccess('Customer testimonial saved to Firestore and published live.');
      } else {
        onSuccess('Testimonial updated in Firestore.');
        onCancelEdit?.();
      }
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Unable to save testimonial to Firestore.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-blue-950 text-white flex items-center justify-center shrink-0">
            <MessageSquarePlus className="w-4 h-4 text-orange-300" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {editingItem ? 'Edit Customer Testimonial' : 'Add Testimonial'}
            </h3>
            <p className="text-xs text-slate-500">
              Saved to the Firestore <span className="font-mono">testimonials</span>{' '}
              collection and reflected immediately on the homepage.
            </p>
          </div>
        </div>
      </div>

      {/* Primary Required Fields: Customer Name, Rating, Feedback Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="admin-testimonial-name"
            className="block text-xs font-semibold text-slate-800 mb-1.5"
          >
            Customer Name *
          </label>
          <input
            id="admin-testimonial-name"
            type="text"
            required
            maxLength={120}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Rajesh Patil"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-800 mb-1.5">
            Customer Rating (1–5 Stars) *
          </span>
          <div className="flex items-center gap-2 h-[42px] px-3 border border-slate-300 rounded-lg bg-slate-50">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  aria-label={`Set rating to ${starVal} star${starVal > 1 ? 's' : ''}`}
                  className="p-1 rounded hover:bg-white transition-colors cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      starVal <= rating
                        ? 'fill-orange-500 text-orange-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="ml-auto font-mono text-xs font-bold text-slate-800 tabular-nums">
              {rating} / 5
            </span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="admin-testimonial-feedback"
            className="block text-xs font-semibold text-slate-800"
          >
            Feedback Content *
          </label>
          <span className="text-[11px] font-mono text-slate-400">
            {feedback.length} / 1500
          </span>
        </div>
        <textarea
          id="admin-testimonial-feedback"
          rows={3}
          required
          minLength={3}
          maxLength={1500}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Write the verified customer feedback in English or Marathi..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
        />
      </div>

      {/* Optional Metadata Fields for Bhokardan Local Context */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label
            htmlFor="admin-testimonial-area"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Area Filter Tag
          </label>
          <select
            id="admin-testimonial-area"
            value={areaId}
            onChange={(e) => setAreaId(e.target.value as BhokardanAreaId)}
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-800"
          >
            <option value="bhokardan">Bhokardan</option>
            <option value="kothara">Kothara</option>
            <option value="bhokarad">Bhokarad</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-testimonial-role"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Role / Occupation (Optional)
          </label>
          <input
            id="admin-testimonial-role"
            type="text"
            maxLength={100}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Farmer / Student"
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
          />
        </div>

        <div>
          <label
            htmlFor="admin-testimonial-location"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Village / Location (Optional)
          </label>
          <input
            id="admin-testimonial-location"
            type="text"
            maxLength={160}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Kothara, Bhokardan"
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
          />
        </div>

        <div>
          <label
            htmlFor="admin-testimonial-service"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Service Used (Optional)
          </label>
          <select
            id="admin-testimonial-service"
            value={serviceUsed}
            onChange={(e) => setServiceUsed(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-800"
          >
            <option value="">General Center Service</option>
            {allServices.map((svc) => (
              <option key={svc.id} value={svc.name.en}>
                {svc.name.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
        <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-800"
          />
          <span>Publish immediately on public website</span>
        </label>

        <div className="flex items-center gap-3">
          {editingItem && onCancelEdit && (
            <button
              type="button"
              disabled={submitting}
              onClick={onCancelEdit}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{editingItem ? 'Save Changes' : 'Add Testimonial'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
