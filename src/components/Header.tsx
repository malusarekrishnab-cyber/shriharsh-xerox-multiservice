import {FileText, Info, Lock, Menu, MoreVertical, Phone, Printer, Sparkles, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {PWAInstallButton} from './PWAInstallButton';

export function Header() {
  const {language, setLanguage, copy} = useLanguage();
  const {config} = useBusinessConfig();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMoreMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!moreMenuOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  const handleAnchor = (sectionId: string) => {
    setMobileOpen(false);
    setMoreMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({behavior: 'smooth'});
      }, 80);
      return;
    }
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({behavior: 'smooth'});
  };

  const handleMenuNavigate = (to: string) => {
    setMoreMenuOpen(false);
    setMobileOpen(false);
    navigate(to);
  };

  const navLinkClass = (path: string) =>
    `transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:text-[#1769AA] hover:underline ${
      location.pathname === path ? 'text-[#1769AA] font-bold' : 'text-slate-700'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand Lockup */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 min-w-0 focus-visible:outline-2 focus-visible:outline-[#1769AA] rounded-lg"
        >
          {config.logoUrl ? (
            <img
              src={config.logoUrl}
              alt=""
              className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-[#12304A] text-white flex items-center justify-center shrink-0">
              <Printer className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 leading-tight">
            <span className="block font-display text-sm sm:text-base font-extrabold tracking-tight text-[#12304A] truncate">
              {language === 'mr' ? config.marathiName : config.englishName}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 truncate">
              {language === 'mr'
                ? 'भोकरद, कोठारा, भोकरदन'
                : 'Bhokarad, Kothara, Bhokardan'}
            </span>
          </div>
        </Link>

        {/* Zone 2: Concise Single-Line Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          <Link to="/" className={navLinkClass('/')}>
            {copy.nav.home}
          </Link>
          <Link to="/services" className={navLinkClass('/services')}>
            {copy.nav.services}
          </Link>
          <Link to="/forms" className={navLinkClass('/forms')}>
            {language === 'mr' ? 'ऑनलाइन फॉर्म' : 'Forms'}
          </Link>
          <Link to="/contact" className={navLinkClass('/contact')}>
            {copy.nav.contact}
          </Link>
        </nav>

        {/* Zone 3: Language Selector + Primary CTA + Mobile Trigger + Three-Dot Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div
            role="group"
            aria-label={language === 'mr' ? 'भाषा निवडा' : 'Select language'}
            className="inline-flex items-center p-0.5 bg-[#F5F8FC] border border-slate-200 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setLanguage('mr')}
              aria-pressed={language === 'mr'}
              className={`px-2 sm:px-2.5 py-1.5 min-h-[36px] text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'mr'
                  ? 'bg-[#1769AA] text-white shadow-2xs'
                  : 'text-slate-700 hover:text-[#12304A]'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-2 sm:px-2.5 py-1.5 min-h-[36px] text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-[#1769AA] text-white shadow-2xs'
                  : 'text-slate-700 hover:text-[#12304A]'
              }`}
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleAnchor('contact')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1769AA]"
          >
            {copy.nav.enquireCta}
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreMenuOpen(false);
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-lg border border-slate-200 text-[#12304A] hover:bg-[#F5F8FC] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Top-Right Three-Dot (⋮) Dropdown Menu */}
          <div ref={moreMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setMoreMenuOpen((prev) => !prev);
              }}
              aria-haspopup="menu"
              aria-expanded={moreMenuOpen}
              aria-label={language === 'mr' ? 'अधिक पर्याय' : 'More options'}
              className={`inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1769AA] ${
                moreMenuOpen
                  ? 'border-[#1769AA] bg-[#F5F8FC] text-[#1769AA]'
                  : 'border-slate-200 bg-white text-[#12304A] hover:bg-[#F5F8FC]'
              }`}
            >
              <MoreVertical className="w-5 h-5" aria-hidden="true" />
            </button>

            {moreMenuOpen && (
              <div
                role="menu"
                aria-label={language === 'mr' ? 'अधिक पर्याय मेनू' : 'Options menu'}
                className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleMenuNavigate('/about')}
                  className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#12304A] hover:bg-[#F5F8FC] hover:text-[#1769AA] transition-colors text-left cursor-pointer"
                >
                  <Info className="w-4 h-4 text-[#1769AA] shrink-0" aria-hidden="true" />
                  <span>{language === 'mr' ? 'आमच्याबद्दल (About)' : 'About'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleMenuNavigate('/contact')}
                  className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#12304A] hover:bg-[#F5F8FC] hover:text-[#1769AA] transition-colors text-left cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-[#1769AA] shrink-0" aria-hidden="true" />
                  <span>{language === 'mr' ? 'संपर्क (Contact)' : 'Contact'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleMenuNavigate('/privacy-policy')}
                  className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#12304A] hover:bg-[#F5F8FC] hover:text-[#1769AA] transition-colors text-left cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#1769AA] shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'mr' ? 'गोपनीयता धोरण (Privacy Policy)' : 'Privacy Policy'}
                  </span>
                </button>

                <div className="my-1.5 border-t border-slate-100" role="separator" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleMenuNavigate('/admin/login')}
                  className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#12304A] transition-colors text-left cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>Admin Login</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Touch-Friendly Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center min-h-[48px] px-3.5 text-base font-semibold text-[#12304A] rounded-xl hover:bg-[#F5F8FC]"
          >
            {copy.nav.home}
          </Link>
          <Link
            to="/services"
            onClick={() => setMobileOpen(false)}
            className="flex items-center min-h-[48px] px-3.5 text-base font-semibold text-[#12304A] rounded-xl hover:bg-[#F5F8FC]"
          >
            {copy.nav.services}
          </Link>
          <Link
            to="/forms"
            onClick={() => setMobileOpen(false)}
            className="flex items-center min-h-[48px] px-3.5 text-base font-semibold text-[#12304A] rounded-xl hover:bg-[#F5F8FC]"
          >
            {language === 'mr' ? 'ऑनलाइन फॉर्म' : 'Online Forms'}
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="flex items-center min-h-[48px] px-3.5 text-base font-semibold text-[#12304A] rounded-xl hover:bg-[#F5F8FC]"
          >
            {copy.nav.contact}
          </Link>

          <div className="pt-2 space-y-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                window.dispatchEvent(new CustomEvent('open-public-ai-chat'));
              }}
              className="w-full min-h-[48px] py-3 px-4 inline-flex items-center justify-center gap-2 text-base font-bold text-[#12304A] bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>{language === 'mr' ? 'AI सेवा मदत (चॅट)' : 'AI Service Chat'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAnchor('contact')}
              className="w-full min-h-[48px] py-3 px-4 text-base font-bold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl cursor-pointer transition-colors"
            >
              {copy.nav.enquireCta}
            </button>
            <PWAInstallButton
              variant="drawer"
              onAfterTrigger={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </header>
  );
}
