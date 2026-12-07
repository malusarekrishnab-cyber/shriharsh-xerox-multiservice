import {
  CheckCircle2,
  Globe,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {DEFAULT_SEO_CONFIG} from '../../config/defaultSeo';
import {useSiteData} from '../../context/SiteDataContext';
import {saveSeoConfigToFirestore} from '../../services/firestoreService';
import {SeoMetaConfig, SeoPageKey} from '../../types';
import {AdminToast} from './AdminShared';

const PAGE_LABELS: Array<{
  key: SeoPageKey;
  title: string;
  route: string;
  hint: string;
}> = [
  {
    key: 'home',
    title: 'Home Page',
    route: '/',
    hint: 'Primary landing page ranking for local Bhokardan, Kothara, Bhokarad, and Jalna searches.',
  },
  {
    key: 'services',
    title: 'Services Directory',
    route: '/services',
    hint: 'Complete catalog page showing Xerox, printing, online forms, and 7/12 services.',
  },
  {
    key: 'forms',
    title: 'Online Forms Portal',
    route: '/forms',
    hint: 'Customer online enquiry forms page.',
  },
  {
    key: 'contact',
    title: 'Contact & Visit',
    route: '/contact',
    hint: 'Shop address, opening hours, Google Maps location, and contact enquiry page.',
  },
];

function LengthBadge({
  length,
  min,
  max,
}: {
  length: number;
  min: number;
  max: number;
}) {
  const optimal = length >= min && length <= max;
  const tooLong = length > max;
  return (
    <span
      className={`font-mono text-[11px] tabular-nums ${
        optimal
          ? 'text-emerald-700 font-semibold'
          : tooLong
            ? 'text-orange-700 font-semibold'
            : 'text-slate-500'
      }`}
    >
      {length} chars (ideal {min}–{max})
    </span>
  );
}

export function AdminSeoManager() {
  const {seoConfig} = useSiteData();
  const [draft, setDraft] = useState<SeoMetaConfig>(seoConfig);
  const [selectedPreviewLang, setSelectedPreviewLang] = useState<'en' | 'mr'>('en');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  useEffect(() => {
    setDraft(seoConfig);
  }, [seoConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSeoConfigToFirestore(draft);
      setToast({
        msg: 'SEO page titles and meta descriptions published live to Firestore.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Unable to save SEO metadata.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAppendLocalKeywords = () => {
    const localTerms = [
      'Bhokarad',
      'Kothara',
      'Bhokardan',
      'Jalna',
      '7/12 extract',
      'Satbara utara',
      'PAN card center',
      'MahaDBT farmer schemes',
      'Xerox & colour print',
    ];
    const existing = draft.metaKeywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const merged = Array.from(new Set([...existing, ...localTerms])).join(', ');
    setDraft({...draft, metaKeywords: merged.slice(0, 600)});
  };

  const handleResetDefaults = () => {
    setDraft(DEFAULT_SEO_CONFIG);
    setToast({
      msg: 'Loaded default Bhokardan local SEO metadata. Click Publish to apply.',
      type: 'success',
    });
  };

  const homeTitlePreview =
    draft.pages.home.title[selectedPreviewLang] || draft.siteName[selectedPreviewLang];
  const homeDescPreview = draft.pages.home.description[selectedPreviewLang];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            SEO & Dynamic Meta Tags
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Update website page titles (<span className="font-mono">&lt;title&gt;</span>) and
            meta descriptions (<span className="font-mono">meta[name=&quot;description&quot;]</span>)
            to boost local Google rankings in Bhokardan &amp; Jalna.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Publish Meta Tags</span>
          </button>
        </div>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {/* Google Search Snippet Preview */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Live Google Search Snippet Preview (Home Page)
            </h3>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setSelectedPreviewLang('en')}
              className={`px-3 py-1 font-semibold rounded-md cursor-pointer ${
                selectedPreviewLang === 'en'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setSelectedPreviewLang('mr')}
              className={`px-3 py-1 font-semibold rounded-md cursor-pointer ${
                selectedPreviewLang === 'mr'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              मराठी
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1 max-w-2xl">
          <p className="text-xs text-emerald-800 font-mono truncate">
            {typeof window !== 'undefined' ? window.location.origin : 'https://shriharshxerox.in'}/
          </p>
          <p className="text-lg font-semibold text-blue-800 leading-snug">
            {homeTitlePreview}
          </p>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {homeDescPreview}
          </p>
        </div>
      </div>

      {/* Global Site Branding & Local Keywords */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 text-sm">
        <h3 className="font-display text-base font-bold text-slate-900">
          Global Site Name, Service Suffix &amp; Local SEO Keywords
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              OpenGraph Site Name (English)
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={draft.siteName.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  siteName: {...draft.siteName, en: e.target.value},
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              OpenGraph Site Name (Marathi)
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={draft.siteName.mr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  siteName: {...draft.siteName, mr: e.target.value},
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Service Detail Page Title Suffix (English)
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.serviceDetailSuffix.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  serviceDetailSuffix: {
                    ...draft.serviceDetailSuffix,
                    en: e.target.value,
                  },
                })
              }
              placeholder="e.g. Shriharsh Xerox & Multi Services"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Service Detail Page Title Suffix (Marathi)
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.serviceDetailSuffix.mr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  serviceDetailSuffix: {
                    ...draft.serviceDetailSuffix,
                    mr: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <label className="text-xs font-semibold text-slate-700">
              Meta Keywords (Comma-separated local search phrases)
            </label>
            <button
              type="button"
              onClick={handleAppendLocalKeywords}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Insert Local Bhokardan Keywords</span>
            </button>
          </div>
          <textarea
            rows={2}
            maxLength={600}
            value={draft.metaKeywords}
            onChange={(e) => setDraft({...draft, metaKeywords: e.target.value})}
            placeholder="Bhokarad, Kothara, Bhokardan, Jalna, 7/12 extract, Xerox, PAN card..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      {/* Per-Page Meta Title & Description Editors */}
      <div className="space-y-4">
        {PAGE_LABELS.map((metaPage) => {
          const pageData = draft.pages[metaPage.key];
          return (
            <div
              key={metaPage.key}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {metaPage.title}
                    </h3>
                    <span className="font-mono text-xs text-blue-800 bg-blue-50 px-2 py-0.5 rounded">
                      {metaPage.route}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{metaPage.hint}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Page Title (English) *
                    </label>
                    <LengthBadge length={pageData.title.en.length} min={30} max={60} />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={pageData.title.en}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pages: {
                          ...draft.pages,
                          [metaPage.key]: {
                            ...pageData,
                            title: {...pageData.title, en: e.target.value},
                          },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Page Title (Marathi) *
                    </label>
                    <LengthBadge length={pageData.title.mr.length} min={30} max={60} />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={pageData.title.mr}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pages: {
                          ...draft.pages,
                          [metaPage.key]: {
                            ...pageData,
                            title: {...pageData.title, mr: e.target.value},
                          },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Meta Description (English) *
                    </label>
                    <LengthBadge
                      length={pageData.description.en.length}
                      min={120}
                      max={160}
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    maxLength={450}
                    value={pageData.description.en}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pages: {
                          ...draft.pages,
                          [metaPage.key]: {
                            ...pageData,
                            description: {
                              ...pageData.description,
                              en: e.target.value,
                            },
                          },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Meta Description (Marathi) *
                    </label>
                    <LengthBadge
                      length={pageData.description.mr.length}
                      min={120}
                      max={160}
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    maxLength={450}
                    value={pageData.description.mr}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pages: {
                          ...draft.pages,
                          [metaPage.key]: {
                            ...pageData,
                            description: {
                              ...pageData.description,
                              mr: e.target.value,
                            },
                          },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </form>
  );
}
