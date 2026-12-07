import {MapPin, Phone, Settings} from 'lucide-react';
import {Link} from 'react-router-dom';
import {sanitizePhoneForHref} from '../config/businessConfig';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {NewsletterSignup} from './NewsletterSignup';
import {OperatingHours} from './OperatingHours';
import {PWAInstallButton} from './PWAInstallButton';

export function Footer() {
  const {language, setLanguage, t, copy} = useLanguage();
  const {config, openSettings} = useBusinessConfig();
  const {categories, content} = useSiteData();

  return (
    <footer className="bg-[#12304A] text-slate-200 border-t border-[#1769AA]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <PWAInstallButton variant="card" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-blue-900/60">
          {/* Brand, Location & Newsletter */}
          <div className="md:col-span-4 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {config.marathiName}
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">{config.englishName}</p>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {t(content.footerTagline)}
            </p>
            <div className="space-y-2">
              <div className="flex items-start gap-2.5 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-1" aria-hidden="true" />
                <span>{t(config.address)}</span>
              </div>
              {config.phone && (
                <div className="flex items-center gap-2.5 text-sm text-slate-200">
                  <Phone className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${sanitizePhoneForHref(config.phone)}`}
                    className="hover:text-white underline underline-offset-4 tabular-nums"
                  >
                    {config.phone}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-800">
              <NewsletterSignup />
            </div>
          </div>

          {/* Quick Links & Categories */}
          <div className="md:col-span-4 grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">{copy.footer.quickLinks}</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    {copy.nav.home}
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    {copy.nav.services}
                  </Link>
                </li>
                <li>
                  <Link to="/forms" className="hover:text-white transition-colors">
                    {language === 'mr' ? 'ऑनलाइन फॉर्म' : 'Online Forms'}
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    {language === 'mr' ? 'आमच्याबद्दल' : 'About'}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    {copy.nav.contact}
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="hover:text-white transition-colors">
                    {language === 'mr' ? 'गोपनीयता धोरण' : 'Privacy Policy'}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openSettings}
                    className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.footer.configureLink}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">{copy.footer.categories}</h3>
              <ul className="space-y-2 text-sm">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`/services?category=${category.id}`}
                      className="hover:text-white transition-colors"
                    >
                      {category.number}. {t(category.name)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Daily Operating Hours */}
          <div className="md:col-span-4">
            <OperatingHours variant="dark" />
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1.5 max-w-2xl">
            <p>{t(content.footerDisclaimer)}</p>
            <p>
              © {new Date().getFullYear()} {copy.footer.copyright}
            </p>
          </div>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setLanguage('mr')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'mr'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
