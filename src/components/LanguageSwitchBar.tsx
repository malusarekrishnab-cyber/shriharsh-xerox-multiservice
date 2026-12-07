import {Languages, MapPin} from 'lucide-react';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';

export function LanguageSwitchBar() {
  const {language, setLanguage, t} = useLanguage();
  const {config} = useBusinessConfig();

  return (
    <div className="bg-slate-100/80 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(config.address)}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Languages className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <div
            role="group"
            aria-label="Choose language"
            className="inline-flex items-center gap-1 p-0.5 bg-white border border-slate-200 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setLanguage('mr')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'mr'
                  ? 'bg-blue-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-blue-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
