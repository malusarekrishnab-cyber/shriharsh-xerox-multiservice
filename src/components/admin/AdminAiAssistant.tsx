import {
  AlertTriangle,
  Bot,
  Check,
  ClipboardList,
  Copy,
  FileText,
  FolderKanban,
  Loader2,
  Megaphone,
  MessageSquareReply,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {
  buildAdminFormsOverview,
  requestAdminAiAssist,
} from '../../services/geminiClientService';
import {AiAssistantTaskType} from '../../types';
import {formatIstSnapshot} from './SmartDateTimeWidget';

const ASSISTANT_TASKS: Array<{
  id: AiAssistantTaskType;
  label: string;
  desc: string;
  defaultPrompt: string;
  icon: typeof Sparkles;
}> = [
  {
    id: 'summarize_enquiries',
    label: "Summarize Today's Enquiries",
    desc: 'Group pending customer requests & priority follow-ups.',
    defaultPrompt:
      "Summarize our pending and recent customer enquiries, grouping by service type and highlighting urgent items to handle first today.",
    icon: ClipboardList,
  },
  {
    id: 'daily_summary',
    label: 'Business Activity Summary',
    desc: 'Brief review of catalog changes, enquiries, and admin actions.',
    defaultPrompt:
      'Provide a concise summary of today’s business activity across enquiries, services, and recent admin operations.',
    icon: Sparkles,
  },
  {
    id: 'write_service_description',
    label: 'Write Service Description',
    desc: 'Generate clean Marathi & English service copy + checklist.',
    defaultPrompt:
      'Write a clear bilingual (English & Marathi) summary, detailed description, and document checklist for a Digital 7/12 & Ferfar Extract service.',
    icon: FileText,
  },
  {
    id: 'draft_customer_response',
    label: 'Draft Customer Reply',
    desc: 'Create polite WhatsApp/SMS replies for pending customers.',
    defaultPrompt:
      'Draft a polite WhatsApp/SMS response template asking a customer to visit our Bhokarad, Kothara center with original documents to proceed with their pending enquiry.',
    icon: MessageSquareReply,
  },
  {
    id: 'suggest_announcement',
    label: 'Suggest Announcement',
    desc: 'Create homepage banner & seasonal citizen notices.',
    defaultPrompt:
      'Suggest 2 concise bilingual (English & Marathi) website announcement banner texts informing local citizens about online form submission and Xerox services.',
    icon: Megaphone,
  },
  {
    id: 'qa_dashboard',
    label: 'Ask About Dashboard Data',
    desc: 'Answer specific questions on live services, counts & logs.',
    defaultPrompt:
      'Which service categories have the fewest configured prices or need status/description attention based on our dashboard data?',
    icon: Bot,
  },
  {
    id: 'organize_catalog',
    label: 'Organize Services & Forms',
    desc: 'Recommend better grouping and dynamic intake fields.',
    defaultPrompt:
      'Review our current services and dynamic forms and suggest improvements to organize categories or simplify customer intake forms.',
    icon: FolderKanban,
  },
];

export function AdminAiAssistant({
  onNavigate,
}: {
  onNavigate?: (tab: string) => void;
}) {
  const {
    allServices,
    allCategories,
    allForms,
    enquiries,
    formSubmissions,
    activityLogs,
    aiConfig,
  } = useSiteData();

  const [selectedTask, setSelectedTask] =
    useState<AiAssistantTaskType>('summarize_enquiries');
  const [language, setLanguage] = useState<'en' | 'mr' | 'bilingual'>('bilingual');
  const [prompt, setPrompt] = useState(ASSISTANT_TASKS[0].defaultPrompt);
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [modelUsed, setModelUsed] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const authorizedContext = useMemo(() => {
    const snap = formatIstSnapshot(new Date());
    const pendingCount =
      enquiries.filter((e) => (e.status ?? 'pending') === 'pending').length +
      formSubmissions.filter((f) => (f.status ?? 'pending') === 'pending').length;
    const completedCount =
      enquiries.filter((e) => e.status === 'completed').length +
      formSubmissions.filter((f) => f.status === 'completed').length;

    return {
      istDateTime: `${snap.dateDDMMYYYY} (${snap.dayName}) ${snap.time12Hour} IST`,
      totalServices: allServices.length,
      activeServices: allServices.filter((s) => s.active !== false).length,
      totalForms: allForms.length,
      pendingEnquiriesCount: pendingCount,
      completedEnquiriesCount: completedCount,
      serviceTitles: allServices.slice(0, 45).map((s) => `${s.name.en} [${s.priceMode || 'unset'}, ${s.availabilityStatus || 'available'}]`),
      categories: allCategories.map((c) => ({
        name: c.name.en,
        count: allServices.filter((s) => s.categoryId === c.id).length,
      })),
      formsSummary: buildAdminFormsOverview(allForms),
      recentEnquirySummaries: enquiries.slice(0, 12).map((e) => ({
        serviceName: e.serviceName,
        status: e.status || 'pending',
        village: e.village || '',
        messageSnippet: (e.message || '').slice(0, 120),
      })),
      recentLogs: activityLogs.slice(0, 12).map((l) => ({
        action: l.action,
        summary: l.summary.slice(0, 140),
      })),
    };
  }, [allServices, allCategories, allForms, enquiries, formSubmissions, activityLogs]);

  const handleTaskSelect = (taskId: AiAssistantTaskType) => {
    setSelectedTask(taskId);
    const found = ASSISTANT_TASKS.find((t) => t.id === taskId);
    if (found) {
      setPrompt(found.defaultPrompt);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await requestAdminAiAssist({
        task: selectedTask,
        prompt,
        language,
        context: authorizedContext,
      });
      setReply(res.reply);
      setModelUsed(res.model);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach Gemini AI assistant.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!reply) return;
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Gemini AI Business Assistant
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Draft bilingual service content, summarize enquiries, plan forms, and query
            authorized dashboard metrics via server-side Gemini.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 self-start">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Admin-Authorized Scope Only</span>
        </div>
      </div>

      {!aiConfig.enabled && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 flex items-center justify-between gap-3">
          <span>
            Gemini AI is currently disabled. Enable it in Admin Settings to run
            assistant prompts.
          </span>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-3 py-1.5 rounded-lg bg-amber-900 text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              Configure AI
            </button>
          )}
        </div>
      )}

      {/* Task Presets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ASSISTANT_TASKS.map((task) => {
          const Icon = task.icon;
          const active = selectedTask === task.id;
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => handleTaskSelect(task.id)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer space-y-1.5 ${
                active
                  ? 'border-blue-800 bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:border-blue-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-blue-800' : 'text-slate-600'}`}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold text-slate-900">{task.label}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">{task.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Prompt Composer */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label
            htmlFor="ai-assistant-prompt"
            className="text-sm font-bold text-slate-900"
          >
            Prompt for Assistant
          </label>
          <select
            aria-label="Output Language"
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as 'en' | 'mr' | 'bilingual')
            }
            className="h-9 px-3 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-800"
          >
            <option value="bilingual">Bilingual (English + Marathi)</option>
            <option value="en">English Only</option>
            <option value="mr">Marathi Only (मराठी)</option>
          </select>
        </div>

        <textarea
          id="ai-assistant-prompt"
          rows={4}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Gemini about today's enquiries, draft service descriptions, suggest announcements..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-800"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            Model: <span className="font-mono font-semibold">{aiConfig.model}</span> ·
            No phone numbers, Aadhaar numbers, OTPs, or secrets are sent.
          </p>
          <button
            type="submit"
            disabled={loading || !aiConfig.enabled || !prompt.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-55 rounded-lg cursor-pointer transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{loading ? 'Generating...' : 'Run AI Assistant'}</span>
          </button>
        </div>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-800 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {reply && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-800" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Assistant Output
              </h3>
              {modelUsed && (
                <span className="font-mono text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {modelUsed}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>
          <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
            {reply}
          </div>
        </div>
      )}
    </div>
  );
}
