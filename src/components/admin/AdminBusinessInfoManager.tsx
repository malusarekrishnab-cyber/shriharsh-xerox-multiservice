import {ImagePlus, Loader2, Save, Trash2} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useBusinessConfig} from '../../context/BusinessConfigContext';
import {
  saveBusinessConfigToFirestore,
  uploadValidatedAsset,
} from '../../services/firestoreService';
import {BusinessConfig} from '../../types';
import {AdminToast} from './AdminShared';

export function AdminBusinessInfoManager() {
  const {config, updateConfig} = useBusinessConfig();
  const [draft, setDraft] = useState<BusinessConfig>(config);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadValidatedAsset(file, 'branding');
      setDraft((prev) => ({...prev, logoUrl: url}));
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Logo upload failed.',
        type: 'error',
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleShopPhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingGallery(true);
    try {
      const url = await uploadValidatedAsset(file, 'branding');
      setDraft((prev) => ({
        ...prev,
        shopImages: [...(prev.shopImages || []), url].slice(0, 8),
      }));
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Photo upload failed.',
        type: 'error',
      });
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const next: BusinessConfig = {
        ...draft,
        openingHours: draft.openingHours.map((entry) => {
          if (entry.isClosed) {
            return {
              ...entry,
              hours: {mr: 'बंद (Closed)', en: 'Closed'},
            };
          }
          if (entry.openTime && entry.closeTime) {
            const formatted = `${entry.openTime} – ${entry.closeTime}`;
            return {
              ...entry,
              hours: {mr: formatted, en: formatted},
            };
          }
          return entry;
        }),
      };
      await saveBusinessConfigToFirestore(next);
      updateConfig(next);
      setToast({
        msg: 'Business profile, hours, and images saved & published live.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to save business info.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Business Information Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Update shop name, contact numbers, daily opening/closing times, logo, shop
            photos, Google Maps link, and social channels.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save & Publish</span>
        </button>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {/* Core Identity */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900">
          Business Identity & Contact
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Marathi Business Name *
            </label>
            <input
              type="text"
              required
              value={draft.marathiName}
              onChange={(e) => setDraft({...draft, marathiName: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              English Business Name *
            </label>
            <input
              type="text"
              required
              value={draft.englishName}
              onChange={(e) => setDraft({...draft, englishName: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={draft.phone}
              onChange={(e) => setDraft({...draft, phone: e.target.value})}
              placeholder="+91 ..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({...draft, whatsappNumber: e.target.value})}
              placeholder="91XXXXXXXXXX"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business Email
            </label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({...draft, email: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Google Maps Direct Link (Optional)
            </label>
            <input
              type="url"
              value={draft.googleMapsLink || ''}
              onChange={(e) => setDraft({...draft, googleMapsLink: e.target.value})}
              placeholder="https://maps.google.com/..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Address (English) *
            </label>
            <textarea
              rows={2}
              required
              value={draft.address.en}
              onChange={(e) =>
                setDraft({...draft, address: {...draft.address, en: e.target.value}})
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Address (Marathi) *
            </label>
            <textarea
              rows={2}
              required
              value={draft.address.mr}
              onChange={(e) =>
                setDraft({...draft, address: {...draft.address, mr: e.target.value}})
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business Description (English)
            </label>
            <textarea
              rows={2}
              value={draft.description?.en || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  description: {
                    ...(draft.description ?? {mr: '', en: ''}),
                    en: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business Description (Marathi)
            </label>
            <textarea
              rows={2}
              value={draft.description?.mr || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  description: {
                    ...(draft.description ?? {mr: '', en: ''}),
                    mr: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Daily Operating Hours */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Daily Opening Hours (Monday – Sunday)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Synced automatically with the footer Operating Hours and Contact section.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {draft.openingHours.map((entry, idx) => (
            <div
              key={`${entry.day.en}-${idx}`}
              className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs sm:text-sm"
            >
              <div className="sm:col-span-3 font-semibold text-slate-800">
                {entry.day.en} <span className="text-xs text-slate-500">({entry.day.mr})</span>
              </div>
              <div className="sm:col-span-3">
                <input
                  type="time"
                  disabled={Boolean(entry.isClosed)}
                  value={entry.openTime || ''}
                  onChange={(e) => {
                    const next = [...draft.openingHours];
                    next[idx] = {...entry, openTime: e.target.value};
                    setDraft({...draft, openingHours: next});
                  }}
                  aria-label={`${entry.day.en} opening time`}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="time"
                  disabled={Boolean(entry.isClosed)}
                  value={entry.closeTime || ''}
                  onChange={(e) => {
                    const next = [...draft.openingHours];
                    next[idx] = {...entry, closeTime: e.target.value};
                    setDraft({...draft, openingHours: next});
                  }}
                  aria-label={`${entry.day.en} closing time`}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(entry.isClosed)}
                    onChange={(e) => {
                      const next = [...draft.openingHours];
                      next[idx] = {...entry, isClosed: e.target.checked};
                      setDraft({...draft, openingHours: next});
                    }}
                    className="rounded border-slate-300"
                  />
                  <span>Closed on {entry.day.en}</span>
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Hours Footer Note (English)
            </label>
            <input
              type="text"
              value={draft.openingHoursPlaceholderNote.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  openingHoursPlaceholderNote: {
                    ...draft.openingHoursPlaceholderNote,
                    en: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Hours Footer Note (Marathi)
            </label>
            <input
              type="text"
              value={draft.openingHoursPlaceholderNote.mr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  openingHoursPlaceholderNote: {
                    ...draft.openingHoursPlaceholderNote,
                    mr: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        {/* Shop Holiday / Closure Notice */}
        <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-slate-900">
                Holiday / Special Closure Notice
              </p>
              <p className="text-slate-500">
                Shown prominently in the Operating Hours card and Public Notice Board when enabled.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.holidayNotice?.enabled)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    holidayNotice: {
                      enabled: e.target.checked,
                      dateLabel: draft.holidayNotice?.dateLabel || '',
                      message: draft.holidayNotice?.message ?? {mr: '', en: ''},
                    },
                  })
                }
                className="rounded border-slate-300"
              />
              <span>Show Holiday Notice</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Holiday Date Label (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 15 Aug (Fri)"
                value={draft.holidayNotice?.dateLabel || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    holidayNotice: {
                      enabled: Boolean(draft.holidayNotice?.enabled),
                      dateLabel: e.target.value,
                      message: draft.holidayNotice?.message ?? {mr: '', en: ''},
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Holiday Message (Marathi)
              </label>
              <input
                type="text"
                placeholder="उदा. स्वातंत्र्य दिनानिमित्त दुकान बंद राहील"
                value={draft.holidayNotice?.message?.mr || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    holidayNotice: {
                      enabled: Boolean(draft.holidayNotice?.enabled),
                      dateLabel: draft.holidayNotice?.dateLabel || '',
                      message: {
                        ...(draft.holidayNotice?.message ?? {mr: '', en: ''}),
                        mr: e.target.value,
                      },
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Holiday Message (English)
              </label>
              <input
                type="text"
                placeholder="e.g. Shop closed for public holiday"
                value={draft.holidayNotice?.message?.en || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    holidayNotice: {
                      enabled: Boolean(draft.holidayNotice?.enabled),
                      dateLabel: draft.holidayNotice?.dateLabel || '',
                      message: {
                        ...(draft.holidayNotice?.message ?? {mr: '', en: ''}),
                        en: e.target.value,
                      },
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Logo & Shop Photos */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <h3 className="font-display text-base font-bold text-slate-900">
          Shop Logo & Photo Gallery
        </h3>

        <div className="flex flex-wrap items-center gap-4">
          {draft.logoUrl && (
            <img
              src={draft.logoUrl}
              alt="Shop Logo"
              className="w-16 h-16 rounded-lg object-cover border border-slate-200"
            />
          )}
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100">
            {uploadingLogo ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImagePlus className="w-4 h-4" />
            )}
            <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo (JPG/PNG/WebP)'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              className="sr-only"
              onChange={(e) => handleLogoUpload(e.target.files?.[0])}
            />
          </label>
          {draft.logoUrl && (
            <button
              type="button"
              onClick={() => setDraft({...draft, logoUrl: ''})}
              className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
            >
              Remove Logo
            </button>
          )}
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">
              Shop Images ({(draft.shopImages || []).length}/8)
            </p>
            <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100">
              {uploadingGallery ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span>{uploadingGallery ? 'Uploading...' : 'Add Shop Photo'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="sr-only"
                onChange={(e) => handleShopPhotoUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          {(draft.shopImages || []).length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(draft.shopImages || []).map((url, idx) => (
                <div key={`${url}-${idx}`} className="relative group">
                  <img
                    src={url}
                    alt=""
                    className="w-full h-24 object-cover rounded-lg border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        shopImages: (draft.shopImages || []).filter((_, i) => i !== idx),
                      })
                    }
                    className="absolute top-1.5 right-1.5 p-1 bg-white/90 text-red-700 rounded border border-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Social Media & Coordinates */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm">
        <h3 className="font-display text-base font-bold text-slate-900">
          Social Media & Map Pin
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="url"
            value={draft.socialLinks.facebook}
            onChange={(e) =>
              setDraft({
                ...draft,
                socialLinks: {...draft.socialLinks, facebook: e.target.value},
              })
            }
            placeholder="Facebook Page URL"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="url"
            value={draft.socialLinks.instagram}
            onChange={(e) =>
              setDraft({
                ...draft,
                socialLinks: {...draft.socialLinks, instagram: e.target.value},
              })
            }
            placeholder="Instagram Profile URL"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="url"
            value={draft.socialLinks.youtube}
            onChange={(e) =>
              setDraft({
                ...draft,
                socialLinks: {...draft.socialLinks, youtube: e.target.value},
              })
            }
            placeholder="YouTube Channel URL"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            value={draft.mapLocation.placeQuery}
            onChange={(e) =>
              setDraft({
                ...draft,
                mapLocation: {...draft.mapLocation, placeQuery: e.target.value},
              })
            }
            placeholder="Google Maps Search Query"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            value={draft.mapLocation.lat ?? ''}
            onChange={(e) =>
              setDraft({
                ...draft,
                mapLocation: {
                  ...draft.mapLocation,
                  lat: e.target.value.trim() ? Number(e.target.value) || null : null,
                },
              })
            }
            placeholder="Latitude (e.g. 20.25...)"
            className="w-full px-3 py-2 font-mono border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            value={draft.mapLocation.lng ?? ''}
            onChange={(e) =>
              setDraft({
                ...draft,
                mapLocation: {
                  ...draft.mapLocation,
                  lng: e.target.value.trim() ? Number(e.target.value) || null : null,
                },
              })
            }
            placeholder="Longitude (e.g. 75.77...)"
            className="w-full px-3 py-2 font-mono border border-slate-300 rounded-lg"
          />
        </div>
      </div>
    </form>
  );
}
