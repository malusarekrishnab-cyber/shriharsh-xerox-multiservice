import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {AUTHORIZED_ADMIN_EMAILS} from '../../config/adminAllowlist';
import {ALLOWED_GEMINI_MODELS} from '../../config/gemini';
import {useAuth} from '../../context/AuthContext';
import {useBusinessConfig} from '../../context/BusinessConfigContext';
import {useSiteData} from '../../context/SiteDataContext';
import {
  saveAiConfigToFirestore,
  saveBusinessConfigToFirestore,
  seedInitialFirestoreData,
} from '../../services/firestoreService';
import {
  fetchAdminAiTelemetry,
  syncAdminAiConfigToServer,
  testAdminGeminiConnection,
} from '../../services/geminiClientService';
import {AiSettingsConfig, AiTelemetryState, GeminiModelId} from '../../types';
import {AdminToast} from './AdminShared';

export function AdminSettingsPanel() {
  const {user} = useAuth();
  const {config, updateConfig} = useBusinessConfig();
  const {aiConfig} = useSiteData();

  const [seeding, setSeeding] = useState(false);
  const [togglingAadhaar, setTogglingAadhaar] = useState(false);

  // Gemini AI Settings state
  const [aiDraft, setAiDraft] = useState<AiSettingsConfig>(aiConfig);
  const [savingAi, setSavingAi] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);
  const [telemetry, setTelemetry] = useState<AiTelemetryState | null>(null);

  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  useEffect(() => {
    setAiDraft(aiConfig);
  }, [aiConfig]);

  const loadTelemetry = useCallback(async () => {
    setLoadingTelemetry(true);
    try {
      const data = await fetchAdminAiTelemetry();
      setTelemetry(data);
    } catch {
      // Keep UI usable even if telemetry endpoint fails transiently
    } finally {
      setLoadingTelemetry(false);
    }
  }, []);

  useEffect(() => {
    void loadTelemetry();
  }, [loadTelemetry]);

  const handleSaveAiConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAi(true);
    try {
      await saveAiConfigToFirestore(aiDraft);
      const nextTelemetry = await syncAdminAiConfigToServer(aiDraft);
      setTelemetry(nextTelemetry);
      setToast({
        msg: 'Gemini AI configuration saved and synced to server.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg:
          err instanceof Error
            ? err.message
            : 'Unable to save Gemini AI configuration.',
        type: 'error',
      });
    } finally {
      setSavingAi(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingAi(true);
    try {
      const res = await testAdminGeminiConnection();
      setTelemetry(res.telemetry);
      setToast({
        msg: `${res.message} (Model: ${res.model})`,
        type: 'success',
      });
    } catch (err) {
      await loadTelemetry();
      setToast({
        msg:
          err instanceof Error
            ? err.message
            : 'Gemini connection test failed.',
        type: 'error',
      });
    } finally {
      setTestingAi(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedInitialFirestoreData();
      setToast({
        msg: res.seeded
          ? 'Default categories, services, and config populated in Firestore.'
          : 'Firestore already has active catalog collections and config.',
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Seeding failed.',
        type: 'error',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleAadhaar = async (checked: boolean) => {
    setTogglingAadhaar(true);
    try {
      const next = {...config, aadhaarAuthorized: checked};
      await saveBusinessConfigToFirestore(next);
      updateConfig(next);
      setToast({
        msg: `Official Aadhaar Center Authorization notice is now ${checked ? 'Enabled' : 'Disabled'}.`,
        type: 'success',
      });
    } catch (err) {
      setToast({
        msg:
          err instanceof Error
            ? err.message
            : 'Failed to update authorization setting.',
        type: 'error',
      });
    } finally {
      setTogglingAadhaar(false);
    }
  };

  const statusBadge = (() => {
    const st = telemetry?.connectionStatus;
    if (st === 'connected') {
      return {
        label: 'Connected & Ready',
        cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      };
    }
    if (st === 'disabled') {
      return {
        label: 'Disabled by Admin',
        cls: 'bg-slate-100 text-slate-700 border-slate-300',
      };
    }
    if (st === 'error') {
      return {
        label: 'API Error Detected',
        cls: 'bg-red-50 text-red-800 border-red-200',
      };
    }
    if (st === 'unconfigured') {
      return {
        label: 'Server Key Not Configured',
        cls: 'bg-amber-50 text-amber-900 border-amber-200',
      };
    }
    return {
      label: 'Checking Status...',
      cls: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  })();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Admin Settings & Security
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Gemini AI configuration, API status & usage monitoring, administrator allowlist,
          and database synchronization.
        </p>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {/* Gemini AI Configuration Management */}
      <form
        onSubmit={handleSaveAiConfig}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-800" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Google Gemini AI Configuration & Monitoring
              </h3>
              <p className="text-xs text-slate-500">
                API keys are handled strictly on the backend server environment and are
                never exposed in browser code.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-semibold ${statusBadge.cls}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {statusBadge.label}
            </span>
            <button
              type="button"
              onClick={() => void loadTelemetry()}
              disabled={loadingTelemetry}
              aria-label="Refresh AI Telemetry"
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingTelemetry ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Enable / Disable Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-start gap-3 p-4 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={aiDraft.enabled}
              onChange={(e) => setAiDraft({...aiDraft, enabled: e.target.checked})}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-800"
            />
            <span className="text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900 block">Enable Gemini AI Features</strong>
              Master switch for AI Daily Summaries, Admin Business Assistant, and customer
              support endpoints.
            </span>
          </label>

          <label className="flex items-start gap-3 p-4 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={aiDraft.publicChatbotEnabled}
              disabled={!aiDraft.enabled}
              onChange={(e) =>
                setAiDraft({...aiDraft, publicChatbotEnabled: e.target.checked})
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-800"
            />
            <span className="text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900 block">
                Enable Public AI Support Chatbot
              </strong>
              Shows the grounded customer help assistant on the public website for services,
              configured pricing, and required documents.
            </span>
          </label>
        </div>

        {/* Backend Model & Request Limits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="ai-model-select"
              className="block text-xs font-semibold text-slate-800"
            >
              Backend Gemini Model
            </label>
            <select
              id="ai-model-select"
              value={aiDraft.model}
              onChange={(e) =>
                setAiDraft({...aiDraft, model: e.target.value as GeminiModelId})
              }
              className="w-full h-10 px-3 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-900"
            >
              {ALLOWED_GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              {ALLOWED_GEMINI_MODELS.find((m) => m.id === aiDraft.model)?.description}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-daily-limit"
              className="block text-xs font-semibold text-slate-800"
            >
              Admin Daily Request Limit
            </label>
            <input
              id="admin-daily-limit"
              type="number"
              min={1}
              max={5000}
              value={aiDraft.adminDailyLimit}
              onChange={(e) =>
                setAiDraft({
                  ...aiDraft,
                  adminDailyLimit: Number(e.target.value) || 1,
                })
              }
              className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 bg-white text-slate-900"
            />
            <p className="text-[11px] text-slate-500">
              Daily quota ceiling for admin summaries & assistant.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="public-daily-limit"
              className="block text-xs font-semibold text-slate-800"
            >
              Public Chat Daily Request Limit
            </label>
            <input
              id="public-daily-limit"
              type="number"
              min={1}
              max={5000}
              value={aiDraft.publicDailyLimit}
              onChange={(e) =>
                setAiDraft({
                  ...aiDraft,
                  publicDailyLimit: Number(e.target.value) || 1,
                })
              }
              className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 bg-white text-slate-900"
            />
            <p className="text-[11px] text-slate-500">
              Combined with per-IP rate limiting (10 req/min).
            </p>
          </div>
        </div>

        {/* Usage Monitoring & Error Status */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
            <span className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-blue-800" />
              Server Usage Monitoring ({telemetry?.istDate || 'IST Today'})
            </span>
            <span className="font-mono text-[11px] font-medium text-slate-600">
              Backend Key:{' '}
              {telemetry
                ? telemetry.keyConfigured
                  ? 'Configured on Server (Masked)'
                  : 'Missing'
                : 'Checking...'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <p className="text-[11px] text-slate-500">Today Admin Usage</p>
              <p className="font-mono font-bold text-slate-900 mt-1 tabular-nums">
                {telemetry?.todayAdminRequests ?? 0} / {aiDraft.adminDailyLimit}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <p className="text-[11px] text-slate-500">Today Public Usage</p>
              <p className="font-mono font-bold text-slate-900 mt-1 tabular-nums">
                {telemetry?.todayPublicRequests ?? 0} / {aiDraft.publicDailyLimit}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <p className="text-[11px] text-slate-500">Total Requests (Session)</p>
              <p className="font-mono font-bold text-slate-900 mt-1 tabular-nums">
                {(telemetry?.totalAdminRequests ?? 0) +
                  (telemetry?.totalPublicRequests ?? 0)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <p className="text-[11px] text-slate-500">Rate-Limit Blocks</p>
              <p className="font-mono font-bold text-slate-900 mt-1 tabular-nums">
                {telemetry?.activeRateLimitedCount ?? 0}
              </p>
            </div>
          </div>

          {telemetry?.lastError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Latest API Error</p>
                <p className="mt-0.5">{telemetry.lastError}</p>
                {telemetry.lastErrorAt && (
                  <p className="text-[11px] opacity-80 mt-0.5 font-mono">
                    {new Date(telemetry.lastErrorAt).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                    })}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={savingAi}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {savingAi && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save AI Settings</span>
          </button>

          <button
            type="button"
            disabled={testingAi || !aiDraft.enabled}
            onClick={() => void handleTestConnection()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-900 bg-blue-50 border border-blue-200 hover:bg-blue-100 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {testingAi && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Test Gemini Connection</span>
          </button>
        </div>
      </form>

      {/* Active Session & Allowlist */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-700" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Authorized Administrator Allowlist (2 Accounts)
          </h3>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Signed in currently as <strong>{user?.email}</strong>. Both client authentication
          and server-side Firestore Security Rules enforce that only these two verified
          emails can read private customer enquiries or write admin changes:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {AUTHORIZED_ADMIN_EMAILS.map((email, idx) => (
            <div
              key={email}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1"
            >
              <span className="font-mono text-[11px] font-semibold text-blue-800">
                ADMIN_EMAIL_{idx + 1}
              </span>
              <p className="font-mono font-semibold text-slate-900 break-all">{email}</p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1.5">
          <p className="font-semibold flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-blue-800 shrink-0" />
            <span>Email & Password Login Note</span>
          </p>
          <p className="leading-relaxed">
            Ensure <strong>Email/Password</strong> is enabled under Firebase Console →
            Authentication → Sign-in method, and that both allowlisted accounts are created
            and email-verified. Public self-registration is strictly disabled.
          </p>
        </div>
      </div>

      {/* Database Seed / Sync */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-800" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Database Synchronization
          </h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          If services or categories have not yet been seeded into Cloud Firestore, run
          synchronization to populate default records so pricing and visibility toggles
          persist cleanly.
        </p>
        <button
          type="button"
          disabled={seeding}
          onClick={handleSeed}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg cursor-pointer"
        >
          {seeding && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Initialize / Check Default Firestore Data</span>
        </button>
      </div>

      {/* Compliance & Official Aadhaar Toggle */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-orange-600" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Compliance & Privacy Controls
          </h3>
        </div>

        <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-700 leading-relaxed">
          <input
            type="checkbox"
            disabled={togglingAadhaar}
            checked={config.aadhaarAuthorized}
            onChange={(e) => handleToggleAadhaar(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-800"
          />
          <span>
            <strong>Official Aadhaar Enrollment / Update Center Authorization Active</strong>
            <br />
            Keep unchecked unless your center holds valid official UIDAI / MahaOnline
            authorization for biometric/mobile updates.
          </span>
        </label>
      </div>
    </div>
  );
}
