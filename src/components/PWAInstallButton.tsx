import {Download, Share, Smartphone, X} from 'lucide-react';
import {useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'card' | 'drawer';
  onAfterTrigger?: () => void;
}

export function PWAInstallButton({
  variant = 'card',
  onAfterTrigger,
}: PWAInstallButtonProps) {
  const {language} = useLanguage();
  const {canShowInstallUi, canInstallNative, promptInstall} = usePWAInstall();
  const [showIosModal, setShowIosModal] = useState(false);

  if (!canShowInstallUi) {
    return null;
  }

  const handleInstallClick = async () => {
    if (canInstallNative) {
      await promptInstall();
      onAfterTrigger?.();
      return;
    }
    setShowIosModal(true);
  };

  const iosGuideModal = showIosModal && (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-ios-install-title"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl p-6 space-y-4 text-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#1769AA]/10 text-[#1769AA] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3
              id="pwa-ios-install-title"
              className="font-display text-base sm:text-lg font-bold text-[#12304A]"
            >
              {language === 'mr'
                ? 'मोबाईलवर अ‍ॅप इंस्टॉल करा'
                : 'Install App on iPhone / iPad'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowIosModal(false)}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol className="space-y-2.5 text-sm text-slate-700 leading-relaxed list-decimal list-inside">
          <li>
            {language === 'mr' ? (
              <>
                Safari ब्राउझरमधील खालच्या <strong>Share</strong> (
                <Share className="w-3.5 h-3.5 inline mx-0.5 text-[#1769AA]" />) बटणावर टॅप करा.
              </>
            ) : (
              <>
                Tap the <strong>Share</strong> (
                <Share className="w-3.5 h-3.5 inline mx-0.5 text-[#1769AA]" />) icon at the bottom of Safari.
              </>
            )}
          </li>
          <li>
            {language === 'mr' ? (
              <>
                खाली स्क्रोल करून <strong>Add to Home Screen</strong> निवडा.
              </>
            ) : (
              <>
                Scroll down and select <strong>Add to Home Screen</strong>.
              </>
            )}
          </li>
          <li>
            {language === 'mr' ? (
              <>
                वरच्या उजव्या कोपऱ्यातील <strong>Add</strong> वर क्लिक करा.
              </>
            ) : (
              <>
                Tap <strong>Add</strong> in the top-right corner to add the shortcut.
              </>
            )}
          </li>
        </ol>

        <button
          type="button"
          onClick={() => {
            setShowIosModal(false);
            onAfterTrigger?.();
          }}
          className="w-full py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl transition-colors cursor-pointer"
        >
          {language === 'mr' ? 'समजले' : 'Got it'}
        </button>
      </div>
    </div>
  );

  if (variant === 'drawer') {
    return (
      <>
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 min-h-[48px] text-sm font-semibold text-[#12304A] bg-[#F59E0B] hover:bg-amber-400 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {language === 'mr'
              ? 'मोबाईल अ‍ॅप इंस्टॉल करा (Install App)'
              : 'Install Mobile App'}
          </span>
        </button>
        {iosGuideModal}
      </>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-blue-800/60 bg-[#1769AA]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F59E0B] text-[#12304A] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              {language === 'mr'
                ? 'श्रीहर्ष सेवा मोबाईल अ‍ॅप इंस्टॉल करा'
                : 'Install Shriharsh Services App'}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              {language === 'mr'
                ? 'होम स्क्रीनवरून १-टॅपमध्ये सेवा, यादी व संपर्क पहा.'
                : 'Open services, document checklists, and shop contact in 1 tap from your home screen.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#12304A] bg-[#F59E0B] hover:bg-amber-400 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{language === 'mr' ? 'अ‍ॅप इंस्टॉल करा' : 'Install App'}</span>
        </button>
      </div>
      {iosGuideModal}
    </>
  );
}
