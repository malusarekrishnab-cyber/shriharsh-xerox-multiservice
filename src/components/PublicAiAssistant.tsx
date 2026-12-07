import {
  Bot,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {
  buildPublicGroundingSnapshot,
  requestPublicCustomerChat,
} from '../services/geminiClientService';
import {PublicChatMessage} from '../types';

export function PublicAiAssistant() {
  const {language} = useLanguage();
  const {config} = useBusinessConfig();
  const {services, categories, aiConfig} = useSiteData();
  const {isOnline, checkConnectivity} = useOnlineStatus();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<PublicChatMessage[]>([]);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const grounding = useMemo(
    () => buildPublicGroundingSnapshot(services, categories, config),
    [services, categories, config]
  );

  useEffect(() => {
    const handleExternalOpen = () => setOpen(true);
    window.addEventListener('open-public-ai-chat', handleExternalOpen);
    return () => window.removeEventListener('open-public-ai-chat', handleExternalOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setStatusNotice('');
    if (!isOnline) {
      setStatusNotice(
        language === 'mr'
          ? 'सध्या इंटरनेट बंद आहे. AI चॅटसाठी इंटरनेट सुरू करा किंवा दुकानावर संपर्क साधा.'
          : 'You are currently offline. Please reconnect to use AI Chat.'
      );
      return;
    }
    fetch('/api/gemini/status', {cache: 'no-store'})
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {keyConfigured?: boolean; enabled?: boolean} | null) => {
        if (!active || !data) return;
        if (!data.keyConfigured) {
          setStatusNotice(
            language === 'mr'
              ? 'AI सेवा सध्या उपलब्ध नाही (Gemini API Key .env किंवा Secrets मध्ये सेट केलेली नाही).'
              : 'AI assistant is currently unavailable because GEMINI_API_KEY is not configured in .env or Secrets.'
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, language, isOnline]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, open]);

  if (!aiConfig.enabled || !aiConfig.publicChatbotEnabled) {
    return null;
  }

  const starterPrompts =
    language === 'mr'
      ? [
          'कोणत्या सेवा उपलब्ध आहेत?',
          '७/१२ किंवा पॅन कार्डसाठी कोणती कागदपत्रे लागतात?',
          'दुकानाची वेळ आणि संपर्क माहिती सांगा',
        ]
      : [
          'What services and configured prices are available?',
          'What documents are required for 7/12 or PAN card?',
          'Share shop opening hours and contact details',
        ];

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;

    const userMsg: PublicChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!rawText) setInput('');
    setSending(true);

    try {
      if (!isOnline) {
        const reachable = await checkConnectivity();
        if (!reachable) {
          throw new Error(
            language === 'mr'
              ? 'तुमचे इंटरनेट कनेक्शन बंद आहे. कृपया इंटरनेट सुरू करून पुन्हा प्रयत्न करा किंवा केंद्रावर संपर्क साधा.'
              : 'You appear to be offline. Please check your internet connection and try again.'
          );
        }
      }
      const res = await requestPublicCustomerChat({
        message: text,
        language,
        history: messages.slice(-6).map((m) => ({role: m.role, text: m.text})),
        grounding,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      const lower = rawMsg.toLowerCase();
      let friendlyMsg = rawMsg;

      if (language === 'mr') {
        if (lower.includes('high demand') || lower.includes('busy')) {
          friendlyMsg =
            'सध्या AI सर्व्हरवर जास्त लोड आहे. कृपया काही सेकंदांनी पुन्हा प्रयत्न करा किंवा थेट चौकशी फॉर्म / WhatsApp वापरा.';
        } else if (lower.includes('not configured') || lower.includes('api key')) {
          friendlyMsg =
            'AI API Key (.env / Secrets) सेट केलेली नाही किंवा अवैध आहे. कृपया चौकशी फॉर्म किंवा WhatsApp द्वारे संपर्क साधा.';
        } else if (lower.includes('quota') || lower.includes('rate limit') || lower.includes('limit reached')) {
          friendlyMsg =
            'आजची AI वापर मर्यादा पूर्ण झाली आहे. कृपया चौकशी फॉर्म भरा किंवा केंद्रावर कॉल करा.';
        } else if (!friendlyMsg) {
          friendlyMsg =
            'सध्या AI मदत उपलब्ध नाही. कृपया चौकशी फॉर्म भरा किंवा केंद्रावर संपर्क साधा.';
        }
      } else if (!friendlyMsg) {
        friendlyMsg =
          'AI support is temporarily unavailable. Please use our Enquiry Form or contact the shop.';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: friendlyMsg,
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Side AI Button stacked cleanly above FloatingWhatsApp */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={
            language === 'mr' ? 'AI ग्राहक मदत चॅट उघडा' : 'Open Floating AI Chat'
          }
          className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-full bg-[#12304A] hover:bg-[#1769AA] text-white text-xs sm:text-sm font-bold shadow-lg border border-[#F59E0B]/50 transition-all hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1769AA]"
        >
          <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">
            {language === 'mr' ? 'AI मदत' : 'AI Chat'}
          </span>
        </button>
      )}

      {/* Floating AI Chat Window */}
      {open && (
        <aside
          aria-label={
            language === 'mr'
              ? 'श्रीहर्ष सेवा सहाय्यक'
              : 'Shriharsh Service Support Assistant'
          }
          className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#12304A] text-white px-4 py-3.5 flex items-center justify-between gap-3 border-b-2 border-[#F59E0B]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#1769AA] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold truncate">
                  {language === 'mr'
                    ? 'AI सेवा सहाय्यक (Chat)'
                    : 'AI Service Assistant'}
                </p>
                <p className="text-[11px] text-blue-200 truncate">
                  {language === 'mr' ? config.marathiName : config.englishName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={language === 'mr' ? 'बंद करा' : 'Close assistant'}
              className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Privacy Guard Notice */}
          <div className="px-3.5 py-2 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-950 flex items-start gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              {language === 'mr'
                ? 'कृपया चॅटमध्ये आधार क्रमांक, OTP किंवा पासवर्ड शेअर करू नका.'
                : 'Never share Aadhaar numbers, OTPs, or passwords in chat.'}
            </span>
          </div>

          {statusNotice && (
            <div
              role="status"
              className="px-3.5 py-2 bg-red-50 border-b border-red-200 text-[11px] font-medium text-red-900"
            >
              {statusNotice}
            </div>
          )}

          {/* Conversation Stream */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50 min-h-[240px]">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                  {language === 'mr'
                    ? 'नमस्कार! मी उपलब्ध सेवा, आवश्यक कागदपत्रे, केंद्राची वेळ व चौकशी मार्गदर्शनाबद्दल मदत करू शकतो.'
                    : 'Hello! Ask me about available services, configured prices, required documents, opening hours, or how to submit an enquiry.'}
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500 px-1">
                    {language === 'mr' ? 'त्वरित प्रश्न:' : 'Quick questions:'}
                  </p>
                  {starterPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void handleSend(q)}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-blue-950 font-medium cursor-pointer transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-blue-800 text-white'
                        : m.error
                          ? 'bg-red-50 border border-red-200 text-red-800'
                          : 'bg-white border border-slate-200 text-slate-800'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-800" />
                <span>
                  {language === 'mr' ? 'उत्तर तयार होत आहे...' : 'Thinking...'}
                </span>
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick Enquiry Redirect Bar */}
          <div className="px-3.5 py-1.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/contact');
              }}
              className="text-blue-800 font-semibold hover:underline cursor-pointer"
            >
              {language === 'mr' ? 'थेट चौकशी फॉर्म →' : 'Enquiry Form →'}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/forms');
              }}
              className="text-slate-600 font-medium hover:underline cursor-pointer"
            >
              {language === 'mr' ? 'ऑनलाइन फॉर्म्स →' : 'Online Forms →'}
            </button>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={400}
              placeholder={
                language === 'mr'
                  ? 'सेवा किंवा कागदपत्रांबद्दल विचारा...'
                  : 'Ask about services, fees, documents...'
              }
              className="flex-1 h-9 px-3 text-xs rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-800"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={language === 'mr' ? 'पाठवा' : 'Send message'}
              className="h-9 px-3 rounded-lg bg-blue-800 hover:bg-blue-900 disabled:opacity-50 text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
