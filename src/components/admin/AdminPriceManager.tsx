import {Loader2, Save, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {updateServicePrice} from '../../services/firestoreService';
import {ServiceItem, ServicePriceMode} from '../../types';
import {formatServicePrice} from '../../utils/serviceFormatters';
import {AdminToast} from './AdminShared';

interface DraftPriceState {
  priceMode: ServicePriceMode;
  priceAmount: number;
  priceLabel: string;
}

export function AdminPriceManager() {
  const {allServices, allCategories} = useSiteData();
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'configured' | 'unset'>('all');
  const [drafts, setDrafts] = useState<Record<string, DraftPriceState>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const getDraft = (svc: ServiceItem): DraftPriceState => {
    return (
      drafts[svc.id] ?? {
        priceMode: svc.priceMode ?? 'unset',
        priceAmount: svc.priceAmount ?? 0,
        priceLabel: svc.priceLabel ?? '',
      }
    );
  };

  const setField = (id: string, svc: ServiceItem, patch: Partial<DraftPriceState>) => {
    const base = getDraft(svc);
    setDrafts((prev) => ({
      ...prev,
      [id]: {...base, ...patch},
    }));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allServices.filter((svc) => {
      const configured = Boolean(svc.priceMode && svc.priceMode !== 'unset');
      if (modeFilter === 'configured' && !configured) return false;
      if (modeFilter === 'unset' && configured) return false;
      if (!q) return true;
      return `${svc.name.en} ${svc.name.mr}`.toLowerCase().includes(q);
    });
  }, [allServices, search, modeFilter]);

  const handleSaveRow = async (svc: ServiceItem) => {
    const draft = getDraft(svc);
    setSavingId(svc.id);
    try {
      await updateServicePrice(
        svc,
        draft.priceMode,
        draft.priceAmount,
        draft.priceLabel
      );
      setToast({
        msg: `Price updated for "${svc.name.en}" and reflected on the live website.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to update price.',
        type: 'error',
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Price Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Set fixed, starting, free, contact-for-price, or custom rates. Unset prices are
          never shown to customers.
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
            placeholder="Filter services by name..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={modeFilter}
            onChange={(e) =>
              setModeFilter(e.target.value as 'all' | 'configured' | 'unset')
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Services</option>
            <option value="configured">Configured Prices Only</option>
            <option value="unset">Unset (Hidden) Prices</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Price Type</th>
                <th className="px-4 py-3">Amount (₹)</th>
                <th className="px-4 py-3">Custom Label</th>
                <th className="px-4 py-3">Live Preview</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((svc) => {
                const draft = getDraft(svc);
                const cat = allCategories.find((c) => c.id === svc.categoryId);
                const preview = formatServicePrice(
                  {
                    ...svc,
                    priceMode: draft.priceMode,
                    priceAmount: draft.priceAmount,
                    priceLabel: draft.priceLabel,
                  },
                  'en'
                );
                return (
                  <tr key={svc.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-slate-900">{svc.name.en}</p>
                      <p className="text-xs text-slate-500">
                        {cat ? cat.name.en : svc.categoryId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <select
                        value={draft.priceMode}
                        onChange={(e) =>
                          setField(svc.id, svc, {
                            priceMode: e.target.value as ServicePriceMode,
                          })
                        }
                        className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="unset">Unset (Hidden)</option>
                        <option value="fixed">Fixed Price</option>
                        <option value="starting">Starting From</option>
                        <option value="free">Free</option>
                        <option value="contact">Contact for Price</option>
                        <option value="custom">Custom Label</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <input
                        type="number"
                        min={0}
                        disabled={
                          draft.priceMode === 'unset' ||
                          draft.priceMode === 'free' ||
                          draft.priceMode === 'contact'
                        }
                        value={draft.priceAmount}
                        onChange={(e) =>
                          setField(svc.id, svc, {
                            priceAmount: Number(e.target.value) || 0,
                          })
                        }
                        className="w-24 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg tabular-nums disabled:bg-slate-100"
                      />
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <input
                        type="text"
                        value={draft.priceLabel}
                        onChange={(e) =>
                          setField(svc.id, svc, {priceLabel: e.target.value})
                        }
                        placeholder="e.g. ₹2 / page"
                        className="w-36 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-3.5 align-top font-mono text-xs font-semibold text-blue-900 tabular-nums whitespace-nowrap">
                      {preview || <span className="text-slate-400 font-normal">Hidden</span>}
                    </td>
                    <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={savingId === svc.id}
                        onClick={() => handleSaveRow(svc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
                      >
                        {savingId === svc.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        <span>Update</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
