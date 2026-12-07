import {Edit3, Eye, EyeOff, ImagePlus, Loader2, Plus, RefreshCw, Trash2, X} from 'lucide-react';
import React, {useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {
  deleteCategory,
  saveCategory,
  syncEightCategoryCatalog,
  uploadValidatedAsset,
} from '../../services/firestoreService';
import {ServiceCategory} from '../../types';
import {resolveCategoryImage} from '../../utils/serviceFormatters';
import {AdminToast, ConfirmDeleteModal} from './AdminShared';

function createBlankCategory(nextIndex: number): ServiceCategory {
  return {
    id: '',
    number: String(nextIndex).padStart(2, '0'),
    name: {mr: '', en: ''},
    shortDesc: {mr: '', en: ''},
    image: '',
    imageAlt: {mr: '', en: ''},
    active: true,
    order: nextIndex,
  };
}

export function AdminCategoriesManager() {
  const {allCategories, allServices} = useSiteData();
  const [editing, setEditing] = useState<ServiceCategory | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncingCatalog, setSyncingCatalog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const handleSyncCatalog = async () => {
    setSyncingCatalog(true);
    try {
      const result = await syncEightCategoryCatalog();
      setToast({
        msg: `Synced 8 categories: ${result.categoriesAdded} added, ${result.servicesMigrated} legacy services mapped, ${result.servicesAdded} starter services added.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to sync 8 standard categories.',
        type: 'error',
      });
    } finally {
      setSyncingCatalog(false);
    }
  };

  const handleToggleActive = async (cat: ServiceCategory) => {
    try {
      const next = cat.active === false;
      await saveCategory({...cat, active: next}, false);
      setToast({
        msg: `Category "${cat.name.en}" is now ${next ? 'Active' : 'Hidden'}.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to toggle category visibility.',
        type: 'error',
      });
    }
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file || !editing) return;
    setUploading(true);
    try {
      const url = await uploadValidatedAsset(file, 'branding');
      setEditing({...editing, image: url});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Upload failed.',
        type: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.en.trim() || !editing.name.mr.trim()) {
      setToast({
        msg: 'Both English and Marathi category names are required.',
        type: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      await saveCategory(editing, isNew);
      setEditing(null);
      setToast({
        msg: isNew ? 'Category created.' : 'Category updated live.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to save category.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      setToast({msg: 'Category deleted.', type: 'success'});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Delete failed.',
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
            Categories Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Organize service departments, display order, banners, and public visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSyncCatalog}
            disabled={syncingCatalog}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-60 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncingCatalog ? 'animate-spin' : ''}`} />
            <span>{syncingCatalog ? 'Syncing...' : 'Sync 8 Standard Categories'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditing(createBlankCategory(allCategories.length + 1));
              setIsNew(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allCategories.map((cat) => {
          const isAct = cat.active !== false;
          const svcCount = allServices.filter((s) => s.categoryId === cat.id).length;
          const previewImg = resolveCategoryImage(cat.id, cat.image);
          return (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                {previewImg && (
                  <img
                    src={previewImg}
                    alt=""
                    className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-blue-800">
                      #{cat.number} · Order {cat.order ?? 1}
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {svcCount} services
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {cat.name.en}
                  </h3>
                  <p className="text-xs text-slate-600">{cat.name.mr}</p>
                  <p className="text-xs text-slate-500 line-clamp-2">{cat.shortDesc.en}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(cat)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                    isAct
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-slate-100 border-slate-300 text-slate-600'
                  }`}
                >
                  {isAct ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{isAct ? 'Active' : 'Hidden'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({...cat});
                      setIsNew(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {isNew ? 'Add Category' : `Edit Category: ${editing.name.en}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category Number (e.g. 01)
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.number}
                    onChange={(e) => setEditing({...editing, number: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editing.order ?? 1}
                    onChange={(e) =>
                      setEditing({...editing, order: Number(e.target.value) || 1})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name.en}
                    onChange={(e) =>
                      setEditing({...editing, name: {...editing.name, en: e.target.value}})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Name (Marathi) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name.mr}
                    onChange={(e) =>
                      setEditing({...editing, name: {...editing.name, mr: e.target.value}})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={editing.shortDesc.en}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        shortDesc: {...editing.shortDesc, en: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Description (Marathi)
                  </label>
                  <textarea
                    rows={2}
                    value={editing.shortDesc.mr}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        shortDesc: {...editing.shortDesc, mr: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer">
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ImagePlus className="w-4 h-4" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Upload Category Image'}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    className="sr-only"
                    onChange={(e) => handleImageUpload(e.target.files?.[0])}
                  />
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.active !== false}
                    onChange={(e) => setEditing({...editing, active: e.target.checked})}
                    className="rounded border-slate-300"
                  />
                  <span>Active (Visible on Public Site)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={`Delete "${deleteTarget?.name.en}"? Services assigned to this category will need reassignment.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
