import {Loader2, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {updateServiceStatus} from '../../services/firestoreService';
import {ServiceAvailabilityStatus, ServiceItem} from '../../types';
import {AVAILABILITY_OPTIONS, AdminToast} from './AdminShared';

export function AdminStatusManager() {
  const {allServices, allCategories} = useSiteData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceAvailabilityStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allServices.filter((svc) => {
      const current = svc.availabilityStatus ?? 'available';
      if (statusFilter !== 'all' && current !== statusFilter) return false;
      if (!q) return true;
      return `${svc.name.en} ${svc.name.mr}`.toLowerCase().includes(q);
    });
  }, [allServices, search, statusFilter]);

  const handleOneClickStatus = async (
    svc: ServiceItem,
    nextStatus: ServiceAvailabilityStatus
  ) => {
    setUpdatingId(svc.id);
    try {
      await updateServiceStatus(svc, nextStatus);
      setToast({
        msg: `"${svc.name.en}" status updated to "${nextStatus}".`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Status update failed.',
        type: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Service Status Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Update service availability with one click. Changes appear immediately across the
          public website.
        </p>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter services..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | ServiceAvailabilityStatus)
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Statuses</option>
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((svc) => {
          const current = svc.availabilityStatus ?? 'available';
          const cat = allCategories.find((c) => c.id === svc.categoryId);
          return (
            <div
              key={svc.id}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div>
                <p className="font-display text-sm sm:text-base font-bold text-slate-900">
                  {svc.name.en}{' '}
                  <span className="text-xs font-normal text-slate-500">({svc.name.mr})</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {cat ? cat.name.en : svc.categoryId}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {updatingId === svc.id && (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-800 mr-1" />
                )}
                {AVAILABILITY_OPTIONS.map((opt) => {
                  const selected = current === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={updatingId === svc.id}
                      onClick={() => handleOneClickStatus(svc, opt.value)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-950 text-white border-blue-950'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          selected ? 'bg-orange-400' : opt.dotClass
                        }`}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
