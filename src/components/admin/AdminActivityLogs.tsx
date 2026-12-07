import {Activity, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';

const IST_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

function formatIstTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return `${IST_FORMATTER.format(parsed)} IST`;
}

export function AdminActivityLogs() {
  const {activityLogs} = useSiteData();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const uniqueActions = useMemo(() => {
    return Array.from(new Set(activityLogs.map((l) => l.action))).sort();
  }, [activityLogs]);

  const counts = useMemo(() => {
    return {
      total: activityLogs.length,
      logins: activityLogs.filter((l) => l.action === 'login').length,
      services: activityLogs.filter(
        (l) => l.action === 'service-created' || l.action === 'service-updated'
      ).length,
      prices: activityLogs.filter((l) => l.action === 'price-changed').length,
    };
  }, [activityLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activityLogs.filter((log) => {
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (!q) return true;
      return `${log.action} ${log.summary} ${log.adminEmail} ${log.targetId || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [activityLogs, search, actionFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Admin Activity Logs
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Immutable audit trail (<span className="font-mono">activity_logs</span>) recording
          admin logins, service create/update operations, price changes, form edits, and
          testimonials.
        </p>
      </div>

      {/* Quick Action Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {label: 'Total Recorded', value: counts.total},
          {label: 'Admin Logins', value: counts.logins},
          {label: 'Service Creates / Edits', value: counts.services},
          {label: 'Price Changes', value: counts.prices},
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            <p className="text-[11px] font-medium text-slate-500">{card.label}</p>
            <p className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit logs by summary, action, or admin email..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Actions</option>
            {uniqueActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
              <tr>
                <th className="px-4 py-3">Timestamp (IST)</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">Administrator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    <div className="inline-flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      <span>No matching activity logs found.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {formatIstTimestamp(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-blue-800 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-slate-900">{log.summary}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {log.adminEmail}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
