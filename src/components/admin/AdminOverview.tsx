import {
  Activity,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  PauseCircle,
  Sparkles,
} from 'lucide-react';
import {useSiteData} from '../../context/SiteDataContext';
import {AdminDailySummarySection} from './AdminDailySummarySection';
import {SmartDateTimeWidget} from './SmartDateTimeWidget';

export function AdminOverview({
  onNavigate,
}: {
  onNavigate: (tab: string) => void;
}) {
  const {
    allServices,
    allCategories,
    allForms,
    enquiries,
    formSubmissions,
    activityLogs,
    adminLoading,
  } = useSiteData();

  const totalServices = allServices.length;
  const activeServices = allServices.filter((s) => s.active !== false).length;
  const inactiveServices = totalServices - activeServices;
  const totalForms = allForms.length;
  const totalEnquiries = enquiries.length + formSubmissions.length;
  const pendingEnquiries =
    enquiries.filter((e) => (e.status ?? 'pending') === 'pending').length +
    formSubmissions.filter((f) => (f.status ?? 'pending') === 'pending').length;

  const inProgressCount =
    enquiries.filter((e) => e.status === 'in-progress').length +
    formSubmissions.filter((f) => f.status === 'in-progress').length;
  const completedCount =
    enquiries.filter((e) => e.status === 'completed').length +
    formSubmissions.filter((f) => f.status === 'completed').length;

  const stats = [
    {
      label: 'Total Services',
      value: totalServices,
      icon: Briefcase,
      color: 'text-blue-800 bg-blue-50 border-blue-200',
      tab: 'services',
    },
    {
      label: 'Active Services',
      value: activeServices,
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      tab: 'services',
    },
    {
      label: 'Inactive Services',
      value: inactiveServices,
      icon: PauseCircle,
      color: 'text-slate-600 bg-slate-100 border-slate-200',
      tab: 'services',
    },
    {
      label: 'Total Forms',
      value: totalForms,
      icon: ClipboardList,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      tab: 'forms',
    },
    {
      label: 'Total Enquiries',
      value: totalEnquiries,
      icon: Inbox,
      color: 'text-blue-900 bg-blue-50 border-blue-200',
      tab: 'enquiries',
    },
    {
      label: 'Pending Enquiries',
      value: pendingEnquiries,
      icon: Clock,
      color: 'text-orange-700 bg-orange-50 border-orange-200',
      tab: 'enquiries',
    },
  ];

  const categoryCounts = allCategories.map((cat) => ({
    id: cat.id,
    name: cat.name.en,
    count: allServices.filter((s) => s.categoryId === cat.id).length,
  }));
  const maxCatCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  if (adminLoading) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Loading dashboard metrics from Firestore...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Dashboard Overview
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Real-time operations summary synced with Firebase Firestore.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('ai-assistant')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-950 hover:bg-blue-900 rounded-lg self-start cursor-pointer transition-colors"
        >
          <Sparkles className="w-4 h-4 text-orange-300" aria-hidden="true" />
          <span>Open AI Business Assistant</span>
        </button>
      </div>

      {/* Live IST Date, Clock & Today's Business Activity */}
      <SmartDateTimeWidget
        enquiries={enquiries}
        formSubmissions={formSubmissions}
        activityLogs={activityLogs}
        allServices={allServices}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-blue-300 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${card.color}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Daily Business Summary + Generate AI Daily Summary */}
      <AdminDailySummarySection onNavigate={onNavigate} />

      {/* Two-Column Analytics & Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Distribution Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              Services by Category
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
            >
              Manage Categories →
            </button>
          </div>
          {categoryCounts.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No categories available yet.</p>
          ) : (
            <div className="space-y-3">
              {categoryCounts.map((c) => {
                const pct = Math.round((c.count / maxCatCount) * 100);
                return (
                  <div key={c.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{c.name}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {c.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-blue-800 rounded-md transition-all"
                        style={{width: `${Math.max(4, pct)}%`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Enquiry Pipeline Chart */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              Enquiry Status Breakdown
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="space-y-3 pt-1">
            {[
              {
                label: 'Pending',
                count: pendingEnquiries,
                barClass: 'bg-orange-500',
              },
              {
                label: 'In Progress',
                count: inProgressCount,
                barClass: 'bg-blue-700',
              },
              {
                label: 'Completed',
                count: completedCount,
                barClass: 'bg-emerald-600',
              },
            ].map((row) => {
              const pct =
                totalEnquiries > 0 ? Math.round((row.count / totalEnquiries) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{row.label}</span>
                    <span className="font-mono tabular-nums text-slate-900 font-semibold">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-md overflow-hidden">
                    <div
                      className={`h-full ${row.barClass} rounded-md`}
                      style={{width: `${pct}%`}}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
            Pricing & availability changes reflect live on the public website via Firestore
            listeners.
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Recent Admin Activities
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('logs')}
            className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
          >
            Full Audit Log →
          </button>
        </div>

        {activityLogs.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">
            No activity logs recorded yet. Actions like creating services or updating content
            are logged automatically.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {activityLogs.slice(0, 7).map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-900">{log.summary}</p>
                  <p className="text-slate-500">
                    <span className="font-mono text-blue-800">{log.action}</span> ·{' '}
                    {log.adminEmail}
                  </p>
                </div>
                <span className="text-slate-400 font-mono tabular-nums shrink-0">
                  {new Intl.DateTimeFormat('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  }).format(new Date(log.createdAt))}{' '}
                  IST
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
