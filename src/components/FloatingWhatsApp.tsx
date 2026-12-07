import {MessageCircle} from 'lucide-react';
import {useLocation, useNavigate} from 'react-router-dom';
import {sanitizeWhatsAppDigits} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';

export function FloatingWhatsApp() {
  const {language} = useLanguage();
  const {config} = useBusinessConfig();
  const location = useLocation();
  const navigate = useNavigate();

  const waDigits = sanitizeWhatsAppDigits(config.whatsappNumber);
  const prefill = encodeURIComponent(
    language === 'mr'
      ? 'नमस्कार श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस, मला सेवेबद्दल चौकशी करायची आहे.'
      : 'Hello Shriharsh Xerox & Multi Services, I would like to enquire about a service.'
  );

  const handleFallbackClick = () => {
    if (location.pathname !== '/') {
      navigate('/contact');
      return;
    }
    const el = document.getElementById('contact');
    el?.scrollIntoView({behavior: 'smooth'});
  };

  if (waDigits) {
    return (
      <a
        href={`https://wa.me/${waDigits}?text=${prefill}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={language === 'mr' ? 'WhatsApp वर संपर्क साधा' : 'Chat on WhatsApp'}
        className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-full bg-[#16A34A] hover:bg-emerald-700 text-white text-sm font-bold shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleFallbackClick}
      aria-label={language === 'mr' ? 'सेवा चौकशी करा' : 'Enquire on WhatsApp or Form'}
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-full bg-[#1769AA] hover:bg-[#12304A] text-white text-sm font-bold shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1769AA]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">
        {language === 'mr' ? 'चौकशी करा' : 'Enquire'}
      </span>
    </button>
  );
}
