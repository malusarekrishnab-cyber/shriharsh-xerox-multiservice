import {
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {
  deleteService,
  sanitizeSlug,
  saveService,
  uploadValidatedAsset,
} from '../../services/firestoreService';
import {
  BilingualText,
  ServiceAvailabilityStatus,
  ServiceItem,
  ServicePriceMode,
} from '../../types';
import {formatServicePrice} from '../../utils/serviceFormatters';
import {AVAILABILITY_OPTIONS, AdminToast, ConfirmDeleteModal} from './AdminShared';

function createBlankService(defaultCategoryId: string): ServiceItem {
  return {
    id: '',
    slug: '',
    categoryId: defaultCategoryId,
    name: {mr: '', en: ''},
    summary: {mr: '', en: ''},
    details: {mr: '', en: ''},
    processingInstructions: {mr: '', en: ''},
    documentsRequired: [{mr: '', en: ''}],
    keywords: [],
    imageUrl: '',
    featured: false,
    active: true,
    availabilityStatus: 'available',
    priceMode: 'unset',
    priceAmount: 0,
    priceLabel: '',
    requiresOfficialAuthorization: false,
  };
}

export function AdminServicesManager() {
  const {allServices, allCategories} = useSiteData();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [keywordsText, setKeywordsText] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allServices.filter((svc) => {
      if (filterCat !== 'all' && svc.categoryId !== filterCat) return false;
      const isAct = svc.active !== false;
      if (filterActive === 'active' && !isAct) return false;
      if (filterActive === 'inactive' && isAct) return false;
      if (!q) return true;
      return `${svc.name.en} ${svc.name.mr} ${svc.slug}`.toLowerCase().includes(q);
    });
  }, [allServices, search, filterCat, filterActive]);

  const openAdd = () => {
    const defaultCat = allCategories[0]?.id || 'xerox';
    setEditingService(createBlankService(defaultCat));
    setKeywordsText('');
    setIsNew(true);
  };

  const openEdit = (svc: ServiceItem) => {
    setEditingService({
      ...svc,
      processingInstructions: svc.processingInstructions ?? {mr: '', en: ''},
      documentsRequired:
        svc.documentsRequired && svc.documentsRequired.length > 0
          ? svc.documentsRequired
          : [{mr: '', en: ''}],
      priceMode: svc.priceMode ?? 'unset',
      priceAmount: svc.priceAmount ?? 0,
      priceLabel: svc.priceLabel ?? '',
      availabilityStatus: svc.availabilityStatus ?? 'available',
    });
    setKeywordsText((svc.keywords || []).join(', '));
    setIsNew(false);
  };

  const handleToggleActive = async (svc: ServiceItem) => {
    try {
      const nextActive = svc.active === false;
      await saveService({...svc, active: nextActive}, false);
      setToast({
        msg: `"${svc.name.en}" is now ${nextActive ? 'Active (Visible)' : 'Inactive (Hidden)'}.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to toggle service status.',
        type: 'error',
      });
    }
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file || !editingService) return;
    setUploadingImg(true);
    try {
      const url = await uploadValidatedAsset(file, 'services');
      setEditingService({...editingService, imageUrl: url});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Image upload failed.',
        type: 'error',
      });
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    if (!editingService.name.en.trim() || !editingService.name.mr.trim()) {
      setToast({
        msg: 'Please enter both English and Marathi service names.',
        type: 'error',
      });
      return;
    }

    const cleanedDocs = (editingService.documentsRequired || []).filter(
      (d) => d.en.trim() || d.mr.trim()
    );

    const nextPayload: ServiceItem = {
      ...editingService,
      slug: sanitizeSlug(editingService.slug || editingService.name.en),
      documentsRequired: cleanedDocs,
      keywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    };

    setSaving(true);
    try {
      await saveService(nextPayload, isNew);
      setEditingService(null);
      setToast({
        msg: isNew ? 'New service created and published.' : 'Service updated live.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Error saving service.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget.id, deleteTarget.name.en);
      setDeleteTarget(null);
      setToast({msg: 'Service deleted successfully.', type: 'success'});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to delete service.',
        type: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Services Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Create, edit, price, activate/deactivate, or delete services shown on the live
            website.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by service name (English / Marathi)..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Categories</option>
            {allCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name.en}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={filterActive}
            onChange={(e) =>
              setFilterActive(e.target.value as 'all' | 'active' | 'inactive')
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Visibility</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Services Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No services matched your filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((svc) => {
                  const cat = allCategories.find((c) => c.id === svc.categoryId);
                  const isAct = svc.active !== false;
                  const priceLabel = formatServicePrice(svc, 'en');
                  const statusMeta =
                    AVAILABILITY_OPTIONS.find(
                      (o) => o.value === (svc.availabilityStatus ?? 'available')
                    ) || AVAILABILITY_OPTIONS[0];

                  return (
                    <tr key={svc.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{svc.name.en}</p>
                        <p className="text-xs text-slate-500">{svc.name.mr}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        {cat ? cat.name.en : svc.categoryId}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-blue-900 tabular-nums">
                        {priceLabel || <span className="text-slate-400 font-normal">Not set</span>}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                          <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(svc)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                            isAct
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-slate-100 border-slate-300 text-slate-600'
                          }`}
                        >
                          {isAct ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>{isAct ? 'Active' : 'Hidden'}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openEdit(svc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(svc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {editingService && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {isNew ? 'Add New Service' : `Edit Service: ${editingService.name.en}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.name.en}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        name: {...editingService.name, en: e.target.value},
                        slug: isNew ? sanitizeSlug(e.target.value) : editingService.slug,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Name (Marathi) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.name.mr}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        name: {...editingService.name, mr: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={editingService.categoryId}
                    onChange={(e) =>
                      setEditingService({...editingService, categoryId: e.target.value})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {allCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingService.slug}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        slug: sanitizeSlug(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Availability Status
                  </label>
                  <select
                    value={editingService.availabilityStatus ?? 'available'}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        availabilityStatus: e.target.value as ServiceAvailabilityStatus,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pricing Configuration */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price Display Mode
                  </label>
                  <select
                    value={editingService.priceMode ?? 'unset'}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        priceMode: e.target.value as ServicePriceMode,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="unset">Not Set (Hidden on site)</option>
                    <option value="fixed">Fixed Price (₹)</option>
                    <option value="starting">Starting From (₹)</option>
                    <option value="free">Free Service</option>
                    <option value="contact">Contact for Price</option>
                    <option value="custom">Custom Label</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingService.priceAmount ?? 0}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        priceAmount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Custom Price Label
                  </label>
                  <input
                    type="text"
                    value={editingService.priceLabel ?? ''}
                    onChange={(e) =>
                      setEditingService({...editingService, priceLabel: e.target.value})
                    }
                    placeholder="e.g. ₹2 per A4 sheet"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Summary (English)
                  </label>
                  <textarea
                    rows={2}
                    value={editingService.summary.en}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        summary: {...editingService.summary, en: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Summary (Marathi)
                  </label>
                  <textarea
                    rows={2}
                    value={editingService.summary.mr}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        summary: {...editingService.summary, mr: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Details (English)
                  </label>
                  <textarea
                    rows={3}
                    value={editingService.details.en}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        details: {...editingService.details, en: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Details (Marathi)
                  </label>
                  <textarea
                    rows={3}
                    value={editingService.details.mr}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        details: {...editingService.details, mr: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Processing Instructions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Processing Instructions (English)
                  </label>
                  <textarea
                    rows={2}
                    value={editingService.processingInstructions?.en || ''}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        processingInstructions: {
                          ...(editingService.processingInstructions ?? {mr: '', en: ''}),
                          en: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Same-day print or 3–5 working days turnaround..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Processing Instructions (Marathi)
                  </label>
                  <textarea
                    rows={2}
                    value={editingService.processingInstructions?.mr || ''}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        processingInstructions: {
                          ...(editingService.processingInstructions ?? {mr: '', en: ''}),
                          mr: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Required Documents Checklist */}
              <div className="space-y-2 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Required Documents Checklist
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingService({
                        ...editingService,
                        documentsRequired: [
                          ...(editingService.documentsRequired || []),
                          {mr: '', en: ''},
                        ],
                      })
                    }
                    className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                  >
                    + Add Document Item
                  </button>
                </div>
                <div className="space-y-2">
                  {(editingService.documentsRequired || []).map((docItem, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        placeholder="English (e.g. Passport photo)"
                        value={docItem.en}
                        onChange={(e) => {
                          const copy: BilingualText[] = [
                            ...editingService.documentsRequired,
                          ];
                          copy[idx] = {...copy[idx], en: e.target.value};
                          setEditingService({...editingService, documentsRequired: copy});
                        }}
                        className="sm:col-span-5 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Marathi (उदा. पासपोर्ट फोटो)"
                        value={docItem.mr}
                        onChange={(e) => {
                          const copy: BilingualText[] = [
                            ...editingService.documentsRequired,
                          ];
                          copy[idx] = {...copy[idx], mr: e.target.value};
                          setEditingService({...editingService, documentsRequired: copy});
                        }}
                        className="sm:col-span-6 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = editingService.documentsRequired.filter(
                            (_, i) => i !== idx
                          );
                          setEditingService({...editingService, documentsRequired: next});
                        }}
                        className="sm:col-span-1 px-2 py-1.5 text-xs text-red-700 bg-red-50 rounded-lg hover:bg-red-100 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Service Image Upload + Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Image (Upload JPG/PNG/WebP or URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100">
                      {uploadingImg ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" />
                      )}
                      <span>{uploadingImg ? 'Uploading...' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        className="sr-only"
                        onChange={(e) => handleImageUpload(e.target.files?.[0])}
                      />
                    </label>
                    {editingService.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingService({...editingService, imageUrl: ''})
                        }
                        className="text-xs text-red-700 hover:underline cursor-pointer"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                  {editingService.imageUrl && (
                    <img
                      src={editingService.imageUrl}
                      alt="Preview"
                      className="mt-2 h-20 w-32 object-cover rounded-lg border border-slate-200"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Search Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={keywordsText}
                    onChange={(e) => setKeywordsText(e.target.value)}
                    placeholder="xerox, print, satbara, pan"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />

                  <div className="flex flex-wrap items-center gap-4 pt-3">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingService.active !== false}
                        onChange={(e) =>
                          setEditingService({...editingService, active: e.target.checked})
                        }
                        className="rounded border-slate-300"
                      />
                      <span>Active (Visible on Public Site)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingService.featured)}
                        onChange={(e) =>
                          setEditingService({...editingService, featured: e.target.checked})
                        }
                        className="rounded border-slate-300"
                      />
                      <span>Featured</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isNew ? 'Create Service' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name.en}"? It will immediately disappear from the public website.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
