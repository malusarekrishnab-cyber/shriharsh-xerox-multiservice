import {CloudOff, Home, RefreshCw, WifiOff} from 'lucide-react';
import {useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const {isOnline, isChecking, checkConnectivity} = useOnlineStatus();
  const {firestoreUnavailable, refreshPublicData} = useSiteData();
  const {language} = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [retrying, setRetrying] = useState(false);

  if (isOnline && !firestoreUnavailable) {
    return null;
  }

  const handleRetry = async () => {
    if (retrying || isChecking) return;
    setRetrying(true);
    try {
      const reachable = await checkConnectivity();
      if (reachable) {
        await refreshPublicData();
      }
    } finally {
      setRetrying(false);
    }
  };

  const handleGoHome = () => {
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const showOfflineBanner = !isOnline;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-amber-50 border-b border-amber-300 text-amber-950 px-4 py-2.5 text-xs sm:text-sm"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2">
          {showOfflineBanner ? (
            <WifiOff className="w-4 h-4 text-amber-800 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          ) : (
            <CloudOff className="w-4 h-4 text-amber-800 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          )}
          <span>
            {showOfflineBanner
              ? language === 'mr'
                ? 'आपण सध्या ऑफलाइन आहात. जतन केलेली माहिती व सेवा यादी दिसत आहे; ताज्या किमती व फॉर्मसाठी इंटरनेट आवश्यक आहे.'
                : 'You are currently offline. Saved pages and service info remain accessible; live prices and forms need internet.'
              : language === 'mr'
                ? 'लाइव्ह डेटा सर्व्हरशी तात्पुरता संपर्क होत नाही. जतन केलेली माहिती दिसत आहे.'
                : 'Live database sync is temporarily unavailable. Showing cached and standard center information.'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => void handleRetry()}
            disabled={retrying || isChecking}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-bold text-[#12304A] bg-white hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${retrying || isChecking ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>
              {retrying || isChecking
                ? language === 'mr'
                  ? 'तपासत आहे...'
                  : 'Retrying...'
                : language === 'mr'
                  ? 'पुन्हा प्रयत्न करा'
                  : 'Retry'}
            </span>
          </button>

          {location.pathname !== '/' && (
            <button
              type="button"
              onClick={handleGoHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-bold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{language === 'mr' ? 'मुख्यपृष्ठ' : 'Home'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
