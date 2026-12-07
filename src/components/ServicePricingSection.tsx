import {IndianRupee, Lock} from 'lucide-react';
import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {useLanguage} from '../context/LanguageContext';
import {useSiteData} from '../context/SiteDataContext';
import {formatServicePrice, getAvailabilityStatusMeta} from '../utils/serviceFormatters';

export function ServicePricingSection() {
  const {language, t} = useLanguage();
  const {services, categories, getCategoryByIdLive} = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Strict Rule: Never display a price unless admin configured priceMode !== 'unset'
  const pricedServices = useMemo(() => {
    return services.filter(
      (svc) => svc.active !== false && svc.priceMode && svc.priceMode !== 'unset'
    );
  }, [services]);

  const visibleRows = useMemo(() => {
    if (selectedCategory === 'all') return pricedServices;
    return pricedServices.filter((svc) => svc.categoryId === selectedCategory);
  }, [pricedServices, selectedCategory]);

  const categoriesWithPrices = useMemo(() => {
    const ids = new Set(pricedServices.map((s) => s.categoryId));
    return categories.filter((c) => ids.has(c.id));
  }, [categories, pricedServices]);

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="py-14 sm:py-16 bg-[#F5F8FC] border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-amber-700">
              {language === 'mr' ? 'अधिकृत सेवा दरपत्रक' : 'Admin-Configured Service Rates'}
            </p>
            <h2
              id="pricing-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#12304A] mt-1 headline-balance"
            >
              {language === 'mr'
                ? 'सेवा शुल्क व दर तक्ता (Service Pricing)'
                : 'Published Service Pricing'}
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base leading-relaxed">
              {language === 'mr'
                ? 'येथे केवळ केंद्राच्या अ‍ॅडमिनने अधिकृतरीत्या निश्चित केलेले व अद्ययावत सेवा दर थेट प्रदर्शित केले जातात.'
                : 'Displaying live service rates officially configured and published by our center administrators.'}
            </p>
          </div>

          {categoriesWithPrices.length > 0 && (
            <div
              role="group"
              aria-label={
                language === 'mr' ? 'दर विभाग निवडा' : 'Filter pricing by category'
              }
              className="inline-flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 overflow-x-auto max-w-full"
            >
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                aria-pressed={selectedCategory === 'all'}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#1769AA] text-white'
                    : 'text-slate-600 hover:text-[#12304A]'
                }`}
              >
                {language === 'mr' ? 'सर्व विभाग' : 'All'}
              </button>
              {categoriesWithPrices.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1769AA] text-white'
                        : 'text-slate-600 hover:text-[#12304A]'
                    }`}
                  >
                    {t(cat.name)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {pricedServices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs p-8 sm:p-10 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#1769AA]/10 text-[#1769AA]">
              <IndianRupee className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-xl mx-auto">
              <h3 className="font-display text-lg font-bold text-[#12304A]">
                {language === 'mr'
                  ? 'किमतीसाठी थेट केंद्रावर संपर्क साधा'
                  : 'Contact Counter for Applicable Service Charges'}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {language === 'mr'
                  ? 'सध्या कोणत्याही सेवेचे दर ऑनलाइन प्रकाशित केलेले नाहीत. अचूक शुल्कासाठी कृपया चौकशी फॉर्म भरा किंवा केंद्रावर संपर्क साधा.'
                  : 'Service rates are published here only once configured in the Admin Dashboard. For exact charges and applicable govt portal fees, please enquire below.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#12304A] rounded-xl transition-colors"
              >
                {language === 'mr' ? 'किमतीसाठी चौकशी करा' : 'Ask for Price'}
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[44px] text-xs sm:text-sm font-medium text-slate-700 bg-[#F5F8FC] border border-slate-300 rounded-xl hover:bg-slate-100"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language === 'mr' ? 'अ‍ॅडमिन दर व्यवस्थापन' : 'Admin Price Manager'}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-[#F5F8FC]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#12304A]">
                      {language === 'mr' ? 'सेवा व विभाग' : 'Service & Category'}
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3.5 text-xs font-bold text-[#12304A] whitespace-nowrap"
                    >
                      {language === 'mr' ? 'उपलब्धता स्थिती' : 'Availability'}
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3.5 text-xs font-bold text-[#12304A] text-right whitespace-nowrap"
                    >
                      {language === 'mr' ? 'निश्चित / लागू दर' : 'Published Rate'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {visibleRows.map((svc) => {
                    const cat = getCategoryByIdLive(svc.categoryId);
                    const priceText = formatServicePrice(svc, language);
                    const statusMeta = getAvailabilityStatusMeta(
                      svc.availabilityStatus,
                      language
                    );
                    return (
                      <tr key={svc.id} className="hover:bg-[#F5F8FC]/60 transition-colors">
                        <td className="px-5 py-4 align-top">
                          <Link
                            to={`/services/${svc.slug}`}
                            className="font-display text-sm font-bold text-[#12304A] hover:text-[#1769AA]"
                          >
                            {t(svc.name)}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {cat ? `${cat.number}. ${t(cat.name)}` : svc.categoryId}
                          </p>
                        </td>
                        <td className="px-5 py-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.textClass}`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`}
                              aria-hidden="true"
                            />
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 align-top text-right whitespace-nowrap">
                          <span className="font-mono tabular-nums text-sm font-bold text-[#1769AA]">
                            {priceText}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-600">
          <p className="leading-relaxed max-w-3xl">
            {language === 'mr'
              ? 'टीप: अधिकृत शासकीय पोर्टल शुल्क, परीक्षा फी किंवा पॅन चलन रक्कम पावतीनुसार स्वतंत्रपणे लागू राहू शकते.'
              : 'Note: Official government portal challans or statutory exam fees apply separately as per receipt.'}
          </p>
          <Link
            to="/contact"
            className="text-xs sm:text-sm font-bold text-[#1769AA] hover:underline whitespace-nowrap shrink-0"
          >
            {language === 'mr'
              ? 'अधिक माहिती व दरांसाठी संपर्क साधा →'
              : 'Ask for custom / bulk rates →'}
          </Link>
        </div>
      </div>
    </section>
  );
}
