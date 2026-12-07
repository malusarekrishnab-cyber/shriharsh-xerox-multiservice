import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import React, {useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {deleteDynamicForm, saveDynamicForm} from '../../services/firestoreService';
import {
  DynamicForm,
  DynamicFormField,
  DynamicFormFieldType,
} from '../../types';
import {AdminToast, ConfirmDeleteModal} from './AdminShared';

const SENSITIVE_FIELD_REGEX = /\b(aadhaar|aadhar|uidai|otp|password)\b/i;

function createBlankForm(): DynamicForm {
  return {
    id: '',
    title: {mr: '', en: ''},
    description: {mr: '', en: ''},
    active: true,
    linkedServiceId: '',
    fields: [
      {
        id: `fld-${Date.now()}`,
        label: {mr: 'संपर्क वेळ / टीप', en: 'Preferred Callback Time'},
        type: 'text',
        required: false,
        options: [],
        order: 1,
      },
    ],
  };
}

export function AdminFormsBuilder() {
  const {allForms, allServices} = useSiteData();
  const [editing, setEditing] = useState<DynamicForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [dropdownRaw, setDropdownRaw] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DynamicForm | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const openNewForm = () => {
    setEditing(createBlankForm());
    setDropdownRaw({});
    setIsNew(true);
  };

  const openEditForm = (frm: DynamicForm) => {
    const optsMap: Record<string, string> = {};
    (frm.fields || []).forEach((f) => {
      optsMap[f.id] = (f.options || []).join(', ');
    });
    setDropdownRaw(optsMap);
    setEditing({
      ...frm,
      fields: [...(frm.fields || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    });
    setIsNew(false);
  };

  const handleToggleActive = async (frm: DynamicForm) => {
    try {
      await saveDynamicForm({...frm, active: !frm.active}, false);
      setToast({
        msg: `Form "${frm.title.en}" is now ${!frm.active ? 'Active' : 'Inactive'}.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to toggle form status.',
        type: 'error',
      });
    }
  };

  const addField = (type: DynamicFormFieldType) => {
    if (!editing) return;
    const id = `fld-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const nextField: DynamicFormField = {
      id,
      label: {mr: '', en: ''},
      type,
      required: false,
      options: type === 'dropdown' ? ['Option 1', 'Option 2'] : [],
      order: editing.fields.length + 1,
    };
    if (type === 'dropdown') {
      setDropdownRaw((prev) => ({...prev, [id]: 'Option 1, Option 2'}));
    }
    setEditing({...editing, fields: [...editing.fields, nextField]});
  };

  const moveField = (index: number, delta: -1 | 1) => {
    if (!editing) return;
    const target = index + delta;
    if (target < 0 || target >= editing.fields.length) return;
    const next = [...editing.fields];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setEditing({
      ...editing,
      fields: next.map((f, i) => ({...f, order: i + 1})),
    });
  };

  const removeField = (fieldId: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      fields: editing.fields
        .filter((f) => f.id !== fieldId)
        .map((f, i) => ({...f, order: i + 1})),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.en.trim() || !editing.title.mr.trim()) {
      setToast({
        msg: 'Please enter both English and Marathi form titles.',
        type: 'error',
      });
      return;
    }

    for (const f of editing.fields) {
      if (!f.label.en.trim() || !f.label.mr.trim()) {
        setToast({
          msg: 'Please fill in both English and Marathi labels for every field.',
          type: 'error',
        });
        return;
      }
      if (
        SENSITIVE_FIELD_REGEX.test(f.label.en) ||
        SENSITIVE_FIELD_REGEX.test(f.label.mr)
      ) {
        setToast({
          msg: `Security rule: Field "${f.label.en}" cannot collect Aadhaar numbers, OTPs, or passwords.`,
          type: 'error',
        });
        return;
      }
    }

    const hydratedFields = editing.fields.map((f, idx) => ({
      ...f,
      order: idx + 1,
      options:
        f.type === 'dropdown'
          ? (dropdownRaw[f.id] ?? (f.options || []).join(', '))
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean)
          : [],
    }));

    setSaving(true);
    try {
      await saveDynamicForm({...editing, fields: hydratedFields}, isNew);
      setEditing(null);
      setToast({
        msg: isNew ? 'Dynamic form created.' : 'Dynamic form updated.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to save form.',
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
      await deleteDynamicForm(deleteTarget.id, deleteTarget.title.en);
      setDeleteTarget(null);
      setToast({msg: 'Form deleted.', type: 'success'});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to delete form.',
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
            Online Forms Builder
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Build custom customer enquiry forms with text, number, dropdown, date, and file
            upload fields. Active forms publish live to `/forms` & the homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Form</span>
        </button>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {allForms.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">
            No custom enquiry forms created yet.
          </p>
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Build Your First Form</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allForms.map((frm) => (
            <div
              key={frm.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-blue-800 font-semibold tabular-nums">
                    {(frm.fields || []).length} custom fields
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(frm)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                      frm.active
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-100 border-slate-300 text-slate-600'
                    }`}
                  >
                    {frm.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{frm.active ? 'Active' : 'Inactive'}</span>
                  </button>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {frm.title.en}
                </h3>
                <p className="text-xs text-slate-600">{frm.title.mr}</p>
                {frm.description.en && (
                  <p className="text-xs text-slate-500 line-clamp-2">{frm.description.en}</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditForm(frm)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Fields</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(frm)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Builder Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {isNew ? 'Create Customer Form' : `Edit Form: ${editing.title.en}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Form Title (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title.en}
                    onChange={(e) =>
                      setEditing({...editing, title: {...editing.title, en: e.target.value}})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Form Title (Marathi) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title.mr}
                    onChange={(e) =>
                      setEditing({...editing, title: {...editing.title, mr: e.target.value}})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={editing.description.en}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        description: {...editing.description, en: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description (Marathi)
                  </label>
                  <textarea
                    rows={2}
                    value={editing.description.mr}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        description: {...editing.description, mr: e.target.value},
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Link to Service (Optional)
                  </label>
                  <select
                    value={editing.linkedServiceId || ''}
                    onChange={(e) =>
                      setEditing({...editing, linkedServiceId: e.target.value})
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">None (General Customer Form)</option>
                    {allServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name.en}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({...editing, active: e.target.checked})}
                    className="rounded border-slate-300"
                  />
                  <span>Active (Show Form on Public Website)</span>
                </label>
              </div>

              {/* Fields Builder */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      Form Fields
                    </h4>
                    <p className="text-xs text-slate-500">
                      Note: Customer Full Name & Mobile Number are always included automatically.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['text', 'number', 'dropdown', 'date', 'file'] as DynamicFormFieldType[]).map(
                      (type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => addField(type)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-md capitalize cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{type}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
                  <ShieldAlert className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>
                    Security policy: Do not add fields requesting Aadhaar numbers, OTPs, or
                    passwords.
                  </span>
                </div>

                <div className="space-y-3">
                  {editing.fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-semibold text-blue-800 uppercase">
                          #{index + 1} · {field.type} field
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveField(index, -1)}
                            aria-label="Move field up"
                            className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === editing.fields.length - 1}
                            onClick={() => moveField(index, 1)}
                            aria-label="Move field down"
                            className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeField(field.id)}
                            aria-label="Remove field"
                            className="p-1.5 text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Label (English) *
                          </label>
                          <input
                            type="text"
                            required
                            value={field.label.en}
                            onChange={(e) => {
                              const next = [...editing.fields];
                              next[index] = {
                                ...field,
                                label: {...field.label, en: e.target.value},
                              };
                              setEditing({...editing, fields: next});
                            }}
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Label (Marathi) *
                          </label>
                          <input
                            type="text"
                            required
                            value={field.label.mr}
                            onChange={(e) => {
                              const next = [...editing.fields];
                              next[index] = {
                                ...field,
                                label: {...field.label, mr: e.target.value},
                              };
                              setEditing({...editing, fields: next});
                            }}
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                      </div>

                      {field.type === 'dropdown' && (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Dropdown Options (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={dropdownRaw[field.id] ?? ''}
                            onChange={(e) =>
                              setDropdownRaw((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            placeholder="Option A, Option B, Option C"
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                      )}

                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => {
                            const next = [...editing.fields];
                            next[index] = {...field, required: e.target.checked};
                            setEditing({...editing, fields: next});
                          }}
                          className="rounded border-slate-300"
                        />
                        <span>Required Field</span>
                      </label>
                    </div>
                  ))}
                </div>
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
                  <span>Save Form</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Dynamic Form?"
        description={`Are you sure you want to delete "${deleteTarget?.title.en}"? Past customer submissions remain stored safely.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
