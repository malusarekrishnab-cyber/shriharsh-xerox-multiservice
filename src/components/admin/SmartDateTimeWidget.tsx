import {Activity, Calendar, Clock, Globe, SunMedium} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  ActivityLogRecord,
  EnquirySubmission,
  FormSubmissionRecord,
  ServiceItem,
} from '../../types';

export interface IstClockSnapshot {
  dateDDMMYYYY: string;
  isoDateYYYYMMDD: string;
  dayName: string;
  time12Hour: string;
  timeZoneLabel: string;
}

export function getIstDateKey(isoOrDate: Date | string): string {
  try {
    const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}

export function formatIstSnapshot(now: Date): IstClockSnapshot {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value || '';

  const day = get('day');
  const month = get('month');
  const year = get('year');
  const dayName = get('weekday');
  const hour = get('hour');
  const minute = get('minute');
  const second = get('second');
  const dayPeriod = (get('dayPeriod') || 'AM').toUpperCase();

  return {
    dateDDMMYYYY: `${day}-${month}-${year}`,
    isoDateYYYYMMDD: `${year}-${month}-${day}`,
    dayName,
    time12Hour: `${hour}:${minute}:${second} ${dayPeriod}`,
    timeZoneLabel: 'Asia/Kolkata (IST · UTC+05:30)',
  };
}

export function SmartDateTimeWidget({
  enquiries,
  formSubmissions,
  activityLogs,
  allServices,
}: {
  enquiries: EnquirySubmission[];
  formSubmissions: FormSubmissionRecord[];
  activityLogs: ActivityLogRecord[];
  allServices: ServiceItem[];
}) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const clock = useMemo(() => formatIstSnapshot(now), [now]);

  const todayActivity = useMemo(() => {
    const todayKey = clock.isoDateYYYYMMDD;
    const todayEnqs = enquiries.filter((e) => getIstDateKey(e.createdAt) === todayKey).length;
    const todayForms = formSubmissions.filter(
      (f) => getIstDateKey(f.createdAt) === todayKey
    ).length;
    const todayLogs = activityLogs.filter((l) => getIstDateKey(l.createdAt) === todayKey).length;
    const activeCount = allServices.filter((s) => s.active !== false).length;

    return {
      todayEnquiriesTotal: todayEnqs + todayForms,
      todayLogs,
      activeCount,
    };
  }, [clock.isoDateYYYYMMDD, enquiries, formSubmissions, activityLogs, allServices]);

  return (
    <section
      aria-label="Live Date Time and Today Business Activity"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="bg-blue-950 text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-orange-300" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-blue-200 font-medium">
                Live Clock
              </p>
              <p className="font-mono text-lg sm:text-xl font-bold tracking-tight tabular-nums">
                {clock.time12Hour}
              </p>
            </div>
          </div>

          <div className="h-8 w-px bg-white/15 hidden sm:block" />

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-200 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-blue-200 font-medium">
                Current Date
              </p>
              <p className="font-mono text-sm sm:text-base font-semibold tabular-nums">
                {clock.dateDDMMYYYY}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SunMedium className="w-4 h-4 text-orange-300 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-blue-200 font-medium">
                Current Day
              </p>
              <p className="text-sm sm:text-base font-semibold">{clock.dayName}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 self-start lg:self-auto">
          <Globe className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
          <span className="font-mono text-blue-100">{clock.timeZoneLabel}</span>
        </div>
      </div>

      {/* Today's Business Activity Strip */}
      <div className="px-5 py-3.5 bg-slate-50 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="flex items-center justify-between sm:justify-start gap-2.5 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <span className="text-slate-600 font-medium">Today&apos;s Enquiries & Forms</span>
          <span className="font-mono font-bold text-blue-900 tabular-nums text-sm">
            {todayActivity.todayEnquiriesTotal}
          </span>
        </div>
        <div className="flex items-center justify-between sm:justify-start gap-2.5 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <span className="text-slate-600 font-medium flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            Today&apos;s Admin Actions
          </span>
          <span className="font-mono font-bold text-emerald-800 tabular-nums text-sm">
            {todayActivity.todayLogs}
          </span>
        </div>
        <div className="flex items-center justify-between sm:justify-start gap-2.5 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <span className="text-slate-600 font-medium">Active Live Services</span>
          <span className="font-mono font-bold text-slate-900 tabular-nums text-sm">
            {todayActivity.activeCount}
          </span>
        </div>
      </div>
    </section>
  );
}
