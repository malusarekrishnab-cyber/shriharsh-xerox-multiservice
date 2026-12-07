import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {requestAiDailySummary} from '../../services/geminiClientService';
import {formatIstSnapshot, getIstDateKey} from './SmartDateTimeWidget';

export function AdminDailySummarySection({
  onNavigate,
}: {
  onNavigate: (tab: string) => void;
}) {
  const {allServices, enquiries, formSubmissions, activityLogs, aiConfig} =
    useSiteData();

  const [summaryLang, setSummaryLang] = useState<'en' | 'mr' | 'bilingual'>('en');
  const [generating, setGenerating] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [usedModel, setUsedModel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(() => {
    const snap = formatIstSnapshot(new Date());
    const todayKey = snap.isoDateYYYYMMDD;

    const todayEnqList = enquiries.filter((e) => getIstDateKey(e.createdAt) === todayKey);
    const todayFormList = formSubmissions.filter(
      (f) => getIstDateKey(f.createdAt) === todayKey
    );
    const todayTotalEnquiries = todayEnqList.length + todayFormList.length;

    const pendingEnquiries =
      enquiries.filter((e) => (e.status ?? 'pending') === 'pending').length +
      formSubmissions.filter((f) => (f.status ?? 'pending') === 'pending').length;

    const completedEnquiries =
      enquiries.filter((e) => e.status === 'completed').length +
      formSubmissions.filter((f) => f.status === 'completed').length;

    const newlyAddedServicesToday = activityLogs
      .filter(
        (l) => l.action === 'service-created' && getIstDateKey(l.createdAt) === todayKey
      )
      .map((l) => l.summary);

    const recentlyUpdatedPricesLogs = activityLogs
      .filter((l) => l.action === 'price-changed')
      .slice(0, 5)
      .map((l) => l.summary);

    const pricedServices = allServices.filter(
      (s) => s.priceMode && s.priceMode !== 'unset'
    );

    const recentConfiguredPrices = pricedServices.slice(0, 8).map((s) => {
      let priceSummary: string = s.priceMode || 'unset';
      if (s.priceMode === 'fixed') priceSummary = `₹${s.priceAmount ?? 0}`;
      else if (s.priceMode === 'starting') priceSummary = `From ₹${s.priceAmount ?? 0}`;
      else if (s.priceMode === 'free') priceSummary = 'Free';
      else if (s.priceMode === 'contact') priceSummary = 'Contact for price';
      else if (s.priceMode === 'custom') priceSummary = s.priceLabel || 'Custom';
      return {name: s.name.en, priceSummary};
    });

    const recentActivities = activityLogs.slice(0, 6).map((l) => ({
      action: l.action,
      summary: l.summary,
      time: new Date(l.createdAt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
      }),
    }));

    const todayEnquiryTopics = [
      ...todayEnqList.map((e) => `${e.serviceName} (${e.status || 'pending'})`),
      ...todayFormList.map((f) => `${f.formTitle} (${f.status || 'pending'})`),
    ].slice(0, 12);

    return {
      snap,
      todayTotalEnquiries,
      pendingEnquiries,
      completedEnquiries,
      totalEnquiriesAllTime: enquiries.length + formSubmissions.length,
      totalServices: allServices.length,
      activeServices: allServices.filter((s) => s.active !== false).length,
      inactiveServices: allServices.filter((s) => s.active === false).length,
      newlyAddedServicesToday,
      recentlyUpdatedPricesCount: recentlyUpdatedPricesLogs.length,
      pricedServicesCount: pricedServices.length,
      recentConfiguredPrices,
      recentActivities,
      todayEnquiryTopics,
    };
  }, [allServices, enquiries, formSubmissions, activityLogs]);

  const handleGenerate = async () => {
    setGenerating(true);
    setErrorMsg('');
    try {
      const snap = formatIstSnapshot(new Date());
      const res = await requestAiDailySummary({
        istDate: snap.dateDDMMYYYY,
        istDay: snap.dayName,
        istTime: snap.time12Hour,
        language: summaryLang,
        metrics: {
          todayTotalEnquiries: metrics.todayTotalEnquiries,
          pendingEnquiries: metrics.pendingEnquiries,
          completedEnquiries: metrics.completedEnquiries,
          totalEnquiriesAllTime: metrics.totalEnquiriesAllTime,
          totalServices: metrics.totalServices,
          activeServices: metrics.activeServices,
          inactiveServices: metrics.inactiveServices,
          newlyAddedServicesToday: metrics.newlyAddedServicesToday,
          configuredPriceServicesCount: metrics.pricedServicesCount,
          recentConfiguredPrices: metrics.recentConfiguredPrices,
          recentActivities: metrics.recentActivities,
          todayEnquiryTopics: metrics.todayEnquiryTopics,
        },
      });
      setAiSummary(res.summary);
      setUsedModel(res.model);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate daily AI summary.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!aiSummary) return;
    try {
      await navigator.clipboard.writeText(aiSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard rejection
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-800" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Daily Business Summary ({metrics.snap.dateDDMMYYYY})
            </h3>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Live snapshot of today&apos;s enquiries, service pricing updates, and admin
            operations powered by Gemini AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Daily Summary Language"
            value={summaryLang}
            onChange={(e) =>
              setSummaryLang(e.target.value as 'en' | 'mr' | 'bilingual')
            }
            className="h-10 px-3 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-800"
          >
            <option value="en">English Summary</option>
            <option value="mr">Marathi Summary (मराठी)</option>
            <option value="bilingual">Bilingual (EN + MR)</option>
          </select>

          <button
            type="button"
            disabled={generating || !aiConfig.enabled}
            onClick={() => void handleGenerate()}
            className="inline-flex items-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-55 rounded-lg cursor-pointer transition-colors"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4 text-orange-300" aria-hidden="true" />
            )}
            <span>Generate AI Daily Summary</span>
          </button>
        </div>
      </div>

      {/* Six Requested Daily Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: "Today's Enquiries",
            value: metrics.todayTotalEnquiries,
            tone: 'bg-blue-50 border-blue-200 text-blue-900',
            tab: 'enquiries',
          },
          {
            label: 'Pending Enquiries',
            value: metrics.pendingEnquiries,
            tone: 'bg-orange-50 border-orange-200 text-orange-800',
            tab: 'enquiries',
          },
          {
            label: 'Completed Enquiries',
            value: metrics.completedEnquiries,
            tone: 'bg-emerald-50 border-emerald-200 text-emerald-800',
            tab: 'enquiries',
          },
          {
            label: 'New Services Today',
            value: metrics.newlyAddedServicesToday.length,
            tone: 'bg-indigo-50 border-indigo-200 text-indigo-800',
            tab: 'services',
          },
          {
            label: 'Recent Price Updates',
            value: metrics.recentlyUpdatedPricesCount,
            tone: 'bg-slate-50 border-slate-200 text-slate-900',
            tab: 'pricing',
          },
          {
            label: 'Recent Admin Logs',
            value: metrics.recentActivities.length,
            tone: 'bg-slate-50 border-slate-200 text-slate-900',
            tab: 'logs',
          },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onNavigate(item.tab)}
            className={`rounded-lg border p-3.5 text-left transition-colors hover:border-blue-400 cursor-pointer ${item.tone}`}
          >
            <p className="text-[11px] font-medium opacity-80 leading-tight">
              {item.label}
            </p>
            <p className="font-mono text-xl font-bold tabular-nums mt-1.5">
              {item.value}
            </p>
          </button>
        ))}
      </div>

      {!aiConfig.enabled && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center justify-between gap-3">
          <span>
            Gemini AI features are currently turned off in Admin Settings.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="font-semibold underline shrink-0 cursor-pointer"
          >
            Open Settings
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {aiSummary && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-950">
              <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
              <span>AI Daily Summary</span>
              {usedModel && (
                <span className="font-mono text-[11px] font-normal text-blue-800 bg-white border border-blue-200 px-2 py-0.5 rounded">
                  {usedModel}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-900 bg-white border border-blue-200 rounded-md hover:bg-blue-50 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
            {aiSummary}
          </div>
        </div>
      )}
    </section>
  );
}
