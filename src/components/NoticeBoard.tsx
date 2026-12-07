import {
  AlertCircle,
  Bell,
  CalendarDays,
  Clock3,
  Megaphone,
} from 'lucide-react';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {NoticeBoardType} from '../types';

const NOTICE_STYLES: Record<
  NoticeBoardType,
  {label: {mr: string; en: string}; iconBg: string; iconColor: string}
> = {
  announcement: {
    label: {mr: 'जाहीर सूचना', en: 'Announcement'},
    iconBg: 'bg-[#1769AA]/10',
    iconColor: 'text-[#1769AA]',
  },
  availability: {
    label: {mr: 'सेवा उपलब्धता', en: 'Service Availability'},
    iconBg: 'bg-emerald-50',
    iconColor: 'text-[#16A34A]',
  },
  holiday: {
    label: {mr: 'सुट्टीची सूचना', en: 'Holiday Notice'},
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-700',
  },
  'important-date': {
    label: {mr: 'महत्त्वाची तारीख', en: 'Important Date'},
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-700',
  },
};

function NoticeIcon({type}: {type: NoticeBoardType}) {
  switch (type) {
    case 'availability':
      return <AlertCircle className="w-5 h-5" aria-hidden="true" />;
    case 'holiday':
      return <Clock3 className="w-5 h-5" aria-hidden="true" />;
    case 'important-date':
      return <CalendarDays className="w-5 h-5" aria-hidden="true" />;
    default:
      return <Megaphone className="w-5 h-5" aria-hidden="true" />;
  }
}

export function NoticeBoard() {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();
  const {content} = useSiteData();

  const activeNotices = (content.notices || []).filter(
    (item) => item.active && (item.title.mr.trim() || item.title.en.trim())
  );

  const hasHolidayNotice =
    Boolean(config.holidayNotice?.enabled) &&
    Boolean(t(config.holidayNotice?.message || {mr: '', en: ''}).trim());

  const hasPrimaryAnnouncement =
    Boolean(content.announcement?.enabled) &&
    Boolean(t(content.announcement.text).trim());

  if (!hasHolidayNotice && !hasPrimaryAnnouncement && activeNotices.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="notice-board-heading"
      className="bg-[#F5F8FC] pt-6 sm:pt-8 pb-2"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1769AA]/10 text-[#1769AA] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="notice-board-heading"
                  className="font-display text-base sm:text-lg font-bold text-[#12304A]"
                >
                  {language === 'mr'
                    ? 'सूचना फलक व ताज्या घडामोडी (Notice Board)'
                    : 'Shop Notice Board & Important Updates'}
                </h2>
                <p className="text-xs text-slate-600">
                  {language === 'mr'
                    ? 'दुकानाच्या वेळा, सुट्टी आणि उपलब्ध सेवांबाबत अधिकृत सूचना'
                    : 'Official announcements, service availability, and holiday notices'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {hasHolidayNotice && config.holidayNotice && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock3 className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-900">
                    <span>
                      {language === 'mr' ? 'सुट्टीची सूचना' : 'Holiday Notice'}
                    </span>
                    {config.holidayNotice.dateLabel && (
                      <span className="text-amber-800 font-semibold tabular-nums">
                        · {config.holidayNotice.dateLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    {t(config.holidayNotice.message)}
                  </p>
                </div>
              </div>
            )}

            {hasPrimaryAnnouncement && (
              <div className="rounded-xl border border-blue-200 bg-[#F5F8FC] p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#1769AA]/10 text-[#1769AA] flex items-center justify-center shrink-0 mt-0.5">
                  <Megaphone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-bold text-[#1769AA]">
                    {language === 'mr' ? 'मुख्य सूचना' : 'Center Update'}
                  </p>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    {t(content.announcement.text)}
                  </p>
                </div>
              </div>
            )}

            {activeNotices.map((notice) => {
              const style = NOTICE_STYLES[notice.type] ?? NOTICE_STYLES.announcement;
              return (
                <article
                  key={notice.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3"
                >
                  <div
                    className={`w-9 h-9 rounded-lg ${style.iconBg} ${style.iconColor} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    <NoticeIcon type={notice.type} />
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-bold ${style.iconColor}`}>
                        {t(style.label)}
                      </span>
                      {notice.verifiedDate?.trim() && (
                        <span className="text-slate-600 font-medium tabular-nums">
                          · {notice.verifiedDate.trim()}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#12304A] leading-snug">
                      {t(notice.title)}
                    </h3>
                    {t(notice.message) && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {t(notice.message)}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
