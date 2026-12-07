import {ImagePlus, Loader2, Plus, Save, Trash2} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {
  saveWebsiteContentToFirestore,
  uploadValidatedAsset,
} from '../../services/firestoreService';
import {NoticeBoardType, WebsiteContentConfig} from '../../types';
import {AdminToast} from './AdminShared';

export function AdminContentManager() {
  const {content} = useSiteData();
  const [draft, setDraft] = useState<WebsiteContentConfig>(content);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  useEffect(() => {
    setDraft(content);
  }, [content]);

  const handleBannerUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingBanner(true);
    try {
      const url = await uploadValidatedAsset(file, 'branding');
      setDraft((prev) => ({...prev, heroBannerUrl: url}));
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Banner upload failed.',
        type: 'error',
      });
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveWebsiteContentToFirestore({
        ...draft,
        notices: (draft.notices || [])
          .filter(
            (n) =>
              n.title.en.trim() ||
              n.title.mr.trim() ||
              n.message.en.trim() ||
              n.message.mr.trim()
          )
          .slice(0, 15),
        faqItems: (draft.faqItems || []).filter(
          (f) => f.question.en.trim() || f.question.mr.trim()
        ),
      });
      setToast({
        msg: 'Website copy, notices, announcements, and FAQs updated live.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to save website content.',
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
            Website Content Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Edit homepage hero headlines, banners, About Us copy, sections, footer notes,
            announcements, promotional banners, and FAQs.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Publish Changes</span>
        </button>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {/* Announcements & Promotional Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              Top Announcement Strip
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.announcement.enabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    announcement: {...draft.announcement, enabled: e.target.checked},
                  })
                }
                className="rounded border-slate-300"
              />
              <span>Enabled</span>
            </label>
          </div>
          <input
            type="text"
            placeholder="Announcement text (English)"
            value={draft.announcement.text.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                announcement: {
                  ...draft.announcement,
                  text: {...draft.announcement.text, en: e.target.value},
                },
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Announcement text (Marathi)"
            value={draft.announcement.text.mr}
            onChange={(e) =>
              setDraft({
                ...draft,
                announcement: {
                  ...draft.announcement,
                  text: {...draft.announcement.text, mr: e.target.value},
                },
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              Promotional Banner
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.promotionalBanner.enabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    promotionalBanner: {
                      ...draft.promotionalBanner,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="rounded border-slate-300"
              />
              <span>Enabled</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Title (English)"
              value={draft.promotionalBanner.title.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promotionalBanner: {
                    ...draft.promotionalBanner,
                    title: {...draft.promotionalBanner.title, en: e.target.value},
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Title (Marathi)"
              value={draft.promotionalBanner.title.mr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promotionalBanner: {
                    ...draft.promotionalBanner,
                    title: {...draft.promotionalBanner.title, mr: e.target.value},
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Description (English)"
              value={draft.promotionalBanner.description.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promotionalBanner: {
                    ...draft.promotionalBanner,
                    description: {
                      ...draft.promotionalBanner.description,
                      en: e.target.value,
                    },
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Description (Marathi)"
              value={draft.promotionalBanner.description.mr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promotionalBanner: {
                    ...draft.promotionalBanner,
                    description: {
                      ...draft.promotionalBanner.description,
                      mr: e.target.value,
                    },
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Public Notice Board Manager */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Public Notice Board ({(draft.notices || []).length}/15)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Publish verified shop announcements, service availability updates, holidays, or
              official dates without inventing unverified deadlines.
            </p>
          </div>
          <button
            type="button"
            disabled={(draft.notices || []).length >= 15}
            onClick={() =>
              setDraft({
                ...draft,
                notices: [
                  ...(draft.notices || []),
                  {
                    id: `notice-${Date.now()}`,
                    type: 'announcement',
                    title: {mr: '', en: ''},
                    message: {mr: '', en: ''},
                    verifiedDate: '',
                    active: true,
                    createdAt: new Date().toISOString(),
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Notice</span>
          </button>
        </div>

        {(draft.notices || []).length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-4">
            No custom Notice Board entries yet. Click &ldquo;Add Notice&rdquo; to post a verified
            announcement, holiday alert, or service availability notice.
          </p>
        ) : (
          <div className="space-y-4">
            {(draft.notices || []).map((notice, idx) => (
              <div
                key={notice.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-semibold text-blue-800">
                      Notice #{idx + 1}
                    </span>
                    <select
                      value={notice.type}
                      onChange={(e) => {
                        const next = [...(draft.notices || [])];
                        next[idx] = {
                          ...notice,
                          type: e.target.value as NoticeBoardType,
                        };
                        setDraft({...draft, notices: next});
                      }}
                      className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-medium text-slate-800"
                    >
                      <option value="announcement">Announcement / सूचना</option>
                      <option value="availability">Service Availability / सेवा स्थिती</option>
                      <option value="holiday">Holiday / सुट्टी</option>
                      <option value="important-date">Important Date / महत्त्वाची तारीख</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notice.active !== false}
                        onChange={(e) => {
                          const next = [...(draft.notices || [])];
                          next[idx] = {...notice, active: e.target.checked};
                          setDraft({...draft, notices: next});
                        }}
                        className="rounded border-slate-300"
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        notices: (draft.notices || []).filter((item) => item.id !== notice.id),
                      })
                    }
                    className="p-1 text-red-700 hover:bg-red-100 rounded cursor-pointer"
                    aria-label="Remove notice"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Title (Marathi)"
                    value={notice.title.mr}
                    onChange={(e) => {
                      const next = [...(draft.notices || [])];
                      next[idx] = {
                        ...notice,
                        title: {...notice.title, mr: e.target.value},
                      };
                      setDraft({...draft, notices: next});
                    }}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Title (English)"
                    value={notice.title.en}
                    onChange={(e) => {
                      const next = [...(draft.notices || [])];
                      next[idx] = {
                        ...notice,
                        title: {...notice.title, en: e.target.value},
                      };
                      setDraft({...draft, notices: next});
                    }}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Verified Date (Optional, e.g. 15 Aug 2026)"
                    value={notice.verifiedDate || ''}
                    onChange={(e) => {
                      const next = [...(draft.notices || [])];
                      next[idx] = {...notice, verifiedDate: e.target.value};
                      setDraft({...draft, notices: next});
                    }}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    rows={2}
                    placeholder="Notice Message (Marathi)"
                    value={notice.message.mr}
                    onChange={(e) => {
                      const next = [...(draft.notices || [])];
                      next[idx] = {
                        ...notice,
                        message: {...notice.message, mr: e.target.value},
                      };
                      setDraft({...draft, notices: next});
                    }}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                  <textarea
                    rows={2}
                    placeholder="Notice Message (English)"
                    value={notice.message.en}
                    onChange={(e) => {
                      const next = [...(draft.notices || [])];
                      next[idx] = {
                        ...notice,
                        message: {...notice.message, en: e.target.value},
                      };
                      setDraft({...draft, notices: next});
                    }}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hero & Sections */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 text-sm">
        <h3 className="font-display text-base font-bold text-slate-900">
          Hero Section & Banner Image
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Homepage Hero Title (English)
            </label>
            <input
              type="text"
              required
              value={draft.heroTitle.en}
              onChange={(e) =>
                setDraft({...draft, heroTitle: {...draft.heroTitle, en: e.target.value}})
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Homepage Hero Title (Marathi)
            </label>
            <input
              type="text"
              required
              value={draft.heroTitle.mr}
              onChange={(e) =>
                setDraft({...draft, heroTitle: {...draft.heroTitle, mr: e.target.value}})
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Homepage Description (English)
            </label>
            <textarea
              rows={2}
              required
              value={draft.heroSubtitle.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  heroSubtitle: {...draft.heroSubtitle, en: e.target.value},
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Homepage Description (Marathi)
            </label>
            <textarea
              rows={2}
              required
              value={draft.heroSubtitle.mr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  heroSubtitle: {...draft.heroSubtitle, mr: e.target.value},
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100">
            {uploadingBanner ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImagePlus className="w-4 h-4" />
            )}
            <span>{uploadingBanner ? 'Uploading...' : 'Replace Hero Banner Image'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              className="sr-only"
              onChange={(e) => handleBannerUpload(e.target.files?.[0])}
            />
          </label>
          {draft.heroBannerUrl && (
            <>
              <img
                src={draft.heroBannerUrl}
                alt="Hero banner preview"
                className="h-12 w-20 object-cover rounded border border-slate-200"
              />
              <button
                type="button"
                onClick={() => setDraft({...draft, heroBannerUrl: ''})}
                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
              >
                Reset to Default Illustration
              </button>
            </>
          )}
        </div>
      </div>

      {/* About, Services, Contact & Footer Section Copy */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm">
        <h3 className="font-display text-base font-bold text-slate-900">
          About Us, Services, Contact & Footer Copy
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="About Us Title (English)"
            value={draft.aboutTitle.en}
            onChange={(e) =>
              setDraft({...draft, aboutTitle: {...draft.aboutTitle, en: e.target.value}})
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="About Us Title (Marathi)"
            value={draft.aboutTitle.mr}
            onChange={(e) =>
              setDraft({...draft, aboutTitle: {...draft.aboutTitle, mr: e.target.value}})
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="About Us Subtitle (English)"
            value={draft.aboutSubtitle.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                aboutSubtitle: {...draft.aboutSubtitle, en: e.target.value},
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="About Us Subtitle (Marathi)"
            value={draft.aboutSubtitle.mr}
            onChange={(e) =>
              setDraft({
                ...draft,
                aboutSubtitle: {...draft.aboutSubtitle, mr: e.target.value},
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Services Section Title (English)"
            value={draft.servicesSectionTitle.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                servicesSectionTitle: {
                  ...draft.servicesSectionTitle,
                  en: e.target.value,
                },
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Services Section Title (Marathi)"
            value={draft.servicesSectionTitle.mr}
            onChange={(e) =>
              setDraft({
                ...draft,
                servicesSectionTitle: {
                  ...draft.servicesSectionTitle,
                  mr: e.target.value,
                },
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Contact Section Title (English)"
            value={draft.contactSectionTitle.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                contactSectionTitle: {
                  ...draft.contactSectionTitle,
                  en: e.target.value,
                },
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Contact Section Title (Marathi)"
            value={draft.contactSectionTitle.mr}
            onChange={(e) =>
              setDraft({
                ...draft,
                contactSectionTitle: {
                  ...draft.contactSectionTitle,
                  mr: e.target.value,
                },
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Footer Tagline (English)"
            value={draft.footerTagline.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                footerTagline: {...draft.footerTagline, en: e.target.value},
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Footer Tagline (Marathi)"
            value={draft.footerTagline.mr}
            onChange={(e) =>
              setDraft({
                ...draft,
                footerTagline: {...draft.footerTagline, mr: e.target.value},
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Footer Disclaimer (English)"
            value={draft.footerDisclaimer.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                footerDisclaimer: {...draft.footerDisclaimer, en: e.target.value},
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Footer Disclaimer (Marathi)"
            value={draft.footerDisclaimer.mr}
            onChange={(e) =>
              setDraft({
                ...draft,
                footerDisclaimer: {...draft.footerDisclaimer, mr: e.target.value},
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      {/* FAQ Editor */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-slate-900">
            FAQ Section Items ({draft.faqItems.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                faqItems: [
                  ...draft.faqItems,
                  {
                    id: `faq-${Date.now()}`,
                    question: {mr: '', en: ''},
                    answer: {mr: '', en: ''},
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-4">
          {draft.faqItems.map((faq, idx) => (
            <div
              key={faq.id}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-blue-800">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      faqItems: draft.faqItems.filter((item) => item.id !== faq.id),
                    })
                  }
                  className="p-1 text-red-700 hover:bg-red-100 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Question (English)"
                  value={faq.question.en}
                  onChange={(e) => {
                    const next = [...draft.faqItems];
                    next[idx] = {...faq, question: {...faq.question, en: e.target.value}};
                    setDraft({...draft, faqItems: next});
                  }}
                  className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Question (Marathi)"
                  value={faq.question.mr}
                  onChange={(e) => {
                    const next = [...draft.faqItems];
                    next[idx] = {...faq, question: {...faq.question, mr: e.target.value}};
                    setDraft({...draft, faqItems: next});
                  }}
                  className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
                <textarea
                  rows={2}
                  placeholder="Answer (English)"
                  value={faq.answer.en}
                  onChange={(e) => {
                    const next = [...draft.faqItems];
                    next[idx] = {...faq, answer: {...faq.answer, en: e.target.value}};
                    setDraft({...draft, faqItems: next});
                  }}
                  className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
                <textarea
                  rows={2}
                  placeholder="Answer (Marathi)"
                  value={faq.answer.mr}
                  onChange={(e) => {
                    const next = [...draft.faqItems];
                    next[idx] = {...faq, answer: {...faq.answer, mr: e.target.value}};
                    setDraft({...draft, faqItems: next});
                  }}
                  className="px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
