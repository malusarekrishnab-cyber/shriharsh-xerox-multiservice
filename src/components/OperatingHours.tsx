import {Clock} from 'lucide-react';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';

interface OperatingHoursProps {
  variant?: 'dark' | 'light';
}

export function OperatingHours({variant = 'dark'}: OperatingHoursProps) {
  const {language, t} = useLanguage();
  const {config} = useBusinessConfig();

  // Map JS getDay() (0 = Sun, 1 = Mon ... 6 = Sat) to Mon-Sun index (0 = Mon ... 6 = Sun)
  const todayJs = new Date().getDay();
  const todayIdx = todayJs === 0 ? 6 : todayJs - 1;

  const isDark = variant === 'dark';

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Clock
          className={`w-4 h-4 shrink-0 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}
          aria-hidden="true"
        />
        <h3
          className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}
        >
          {language === 'mr' ? 'दुकानाची दैनंदिन वेळ' : 'Operating Hours'}
        </h3>
      </div>

      <dl className="space-y-1.5 text-xs">
        {config.openingHours.map((entry, idx) => {
          const isToday = config.openingHours.length === 7 && idx === todayIdx;
          const displayHours = entry.isClosed
            ? language === 'mr'
              ? 'बंद (Closed)'
              : 'Closed'
            : entry.openTime && entry.closeTime
              ? `${entry.openTime} – ${entry.closeTime}`
              : t(entry.hours);

          return (
            <div
              key={`${entry.day.en}-${idx}`}
              className={`flex items-center justify-between gap-3 py-1 ${
                idx > 0
                  ? isDark
                    ? 'border-t border-slate-800/80'
                    : 'border-t border-slate-100'
                  : ''
              }`}
            >
              <dt
                className={`font-medium whitespace-nowrap ${
                  isToday
                    ? isDark
                      ? 'text-orange-300'
                      : 'text-blue-800 font-semibold'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-700'
                }`}
              >
                {t(entry.day)}
                {isToday && (
                  <span className="ml-1.5 text-[11px] opacity-80">
                    ({language === 'mr' ? 'आज' : 'Today'})
                  </span>
                )}
              </dt>
              <dd
                className={`tabular-nums text-right ${
                  entry.isClosed
                    ? isDark
                      ? 'text-slate-400'
                      : 'text-slate-500'
                    : isDark
                      ? 'text-slate-200'
                      : 'text-slate-700'
                }`}
              >
                {displayHours}
              </dd>
            </div>
          );
        })}
      </dl>

      {config.holidayNotice?.enabled &&
        (config.holidayNotice.message.mr || config.holidayNotice.message.en) && (
          <div
            className={`rounded-lg border p-2.5 text-xs leading-relaxed ${
              isDark
                ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <p className="font-semibold">
              {language === 'mr' ? 'सुट्टीची सूचना' : 'Holiday Notice'}
              {config.holidayNotice.dateLabel
                ? ` (${config.holidayNotice.dateLabel})`
                : ''}
            </p>
            <p className="mt-0.5">{t(config.holidayNotice.message)}</p>
          </div>
        )}

      {config.openingHoursPlaceholderNote && (
        <p className={`text-[11px] leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
          {t(config.openingHoursPlaceholderNote)}
        </p>
      )}
    </div>
  );
}
