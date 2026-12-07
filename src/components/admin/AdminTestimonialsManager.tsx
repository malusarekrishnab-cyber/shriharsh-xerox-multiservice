import {
  Edit3,
  Eye,
  EyeOff,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {
  deleteTestimonial,
  saveTestimonial,
} from '../../services/firestoreService';
import {TestimonialRecord} from '../../types';
import {AddTestimonialForm} from './AddTestimonialForm';
import {AdminToast, ConfirmDeleteModal} from './AdminShared';

export function AdminTestimonialsManager() {
  const {allTestimonials} = useSiteData();
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<TestimonialRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRecord | null>(null);
  const [busyId, setBusyId] = useState('');
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allTestimonials;
    return allTestimonials.filter(
      (item) =>
        item.customerName.toLowerCase().includes(q) ||
        item.feedback.toLowerCase().includes(q) ||
        (item.serviceUsed || '').toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q)
    );
  }, [allTestimonials, search]);

  const handleToggleActive = async (item: TestimonialRecord) => {
    setBusyId(item.id);
    try {
      await saveTestimonial({...item, active: !item.active}, false);
      setToast({
        msg: `Testimonial by "${item.customerName}" is now ${!item.active ? 'Visible' : 'Hidden'} on the public website.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Unable to update visibility.',
        type: 'error',
      });
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteTestimonial(deleteTarget.id, deleteTarget.customerName);
      if (editingItem?.id === deleteTarget.id) {
        setEditingItem(null);
      }
      setToast({
        msg: `Deleted testimonial by "${deleteTarget.customerName}".`,
        type: 'success',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to delete testimonial.',
        type: 'error',
      });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Customer Testimonials Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Manually add verified local client feedback and star ratings to Firestore and
          publish directly to the homepage.
        </p>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      <AddTestimonialForm
        editingItem={editingItem}
        onSuccess={(msg) => setToast({msg, type: 'success'})}
        onError={(msg) => setToast({msg, type: 'error'})}
        onCancelEdit={() => setEditingItem(null)}
      />

      {/* Saved Testimonials List */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Published & Saved Testimonials ({allTestimonials.length})
            </h3>
            <p className="text-xs text-slate-500">
              Active entries stream automatically to the public Testimonials section.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search testimonials..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-lg">
            {allTestimonials.length === 0
              ? 'No testimonials saved in Firestore yet. Use the form above to add one.'
              : 'No testimonials matched your search.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= item.rating
                              ? 'fill-orange-500 text-orange-500'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>

                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${
                        item.active
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-200 text-slate-700 border-slate-300'
                      }`}
                    >
                      {item.active ? 'Published' : 'Hidden'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-800 leading-relaxed">
                    “{item.feedback}”
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-slate-900 truncate">
                      {item.customerName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {[item.role, item.serviceUsed, item.location]
                        .filter(Boolean)
                        .join(' · ') || item.areaId}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleToggleActive(item)}
                      title={item.active ? 'Hide from website' : 'Publish on website'}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {item.active ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4 text-emerald-700" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(item);
                        window.scrollTo({top: 0, behavior: 'smooth'});
                      }}
                      title="Edit testimonial"
                      className="p-2 rounded-lg border border-slate-200 bg-white text-blue-800 hover:bg-blue-50 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete testimonial"
                      className="p-2 rounded-lg border border-slate-200 bg-white text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        busy={Boolean(busyId)}
        title="Delete Customer Testimonial?"
        description={`Are you sure you want to permanently remove the testimonial by "${deleteTarget?.customerName}" from Firestore?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
