import {RotateCcw, Save, X} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useAuth} from '../context/AuthContext';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {saveBusinessConfigToFirestore} from '../services/firestoreService';

export function ShopSettingsModal() {
  const {language} = useLanguage();
  const {isAuthorizedAdmin} = useAuth();
  const {config, updateConfig, resetConfig, isSettingsOpen, closeSettings} =
    useBusinessConfig();

  const [phone, setPhone] = useState(config.phone);
  const [whatsappNumber, setWhatsappNumber] = useState(config.whatsappNumber);
  const [email, setEmail] = useState(config.email);
  const [monSatHoursMr, setMonSatHoursMr] = useState(
    config.openingHours[0]?.hours.mr || ''
  );
  const [monSatHoursEn, setMonSatHoursEn] = useState(
    config.openingHours[0]?.hours.en || ''
  );
  const [sunHoursMr, setSunHoursMr] = useState(
    (config.openingHours[6] ?? config.openingHours[1])?.hours.mr || ''
  );
  const [sunHoursEn, setSunHoursEn] = useState(
    (config.openingHours[6] ?? config.openingHours[1])?.hours.en || ''
  );
  const [aadhaarAuthorized, setAadhaarAuthorized] = useState(config.aadhaarAuthorized);
  const [placeQuery, setPlaceQuery] = useState(config.mapLocation.placeQuery);
  const [latInput, setLatInput] = useState(
    config.mapLocation.lat !== null ? String(config.mapLocation.lat) : ''
  );
  const [lngInput, setLngInput] = useState(
    config.mapLocation.lng !== null ? String(config.mapLocation.lng) : ''
  );
  const [facebook, setFacebook] = useState(config.socialLinks.facebook);
  const [instagram, setInstagram] = useState(config.socialLinks.instagram);
  const [youtube, setYoutube] = useState(config.socialLinks.youtube);

  useEffect(() => {
    if (!isSettingsOpen) return;
    setPhone(config.phone);
    setWhatsappNumber(config.whatsappNumber);
    setEmail(config.email);
    setMonSatHoursMr(config.openingHours[0]?.hours.mr || '');
    setMonSatHoursEn(config.openingHours[0]?.hours.en || '');
    setSunHoursMr((config.openingHours[6] ?? config.openingHours[1])?.hours.mr || '');
    setSunHoursEn((config.openingHours[6] ?? config.openingHours[1])?.hours.en || '');
    setAadhaarAuthorized(config.aadhaarAuthorized);
    setPlaceQuery(config.mapLocation.placeQuery);
    setLatInput(config.mapLocation.lat !== null ? String(config.mapLocation.lat) : '');
    setLngInput(config.mapLocation.lng !== null ? String(config.mapLocation.lng) : '');
    setFacebook(config.socialLinks.facebook);
    setInstagram(config.socialLinks.instagram);
    setYoutube(config.socialLinks.youtube);
  }, [isSettingsOpen, config]);

  if (!isSettingsOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLat = latInput.trim() ? Number(latInput.trim()) : null;
    const parsedLng = lngInput.trim() ? Number(lngInput.trim()) : null;
    const validCoords =
      parsedLat !== null &&
      parsedLng !== null &&
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLng);

    const updatedHours = config.openingHours.map((entry, idx) => {
      const isSunday = idx === config.openingHours.length - 1;
      return {
        ...entry,
        hours: {
          mr: (isSunday ? sunHoursMr : monSatHoursMr).trim() || entry.hours.mr,
          en: (isSunday ? sunHoursEn : monSatHoursEn).trim() || entry.hours.en,
        },
      };
    });

    const nextConfig = {
      ...config,
      phone: phone.trim(),
      whatsappNumber: whatsappNumber.trim(),
      email: email.trim(),
      aadhaarAuthorized,
      openingHours: updatedHours,
      mapLocation: {
        ...config.mapLocation,
        placeQuery: placeQuery.trim() || config.mapLocation.placeQuery,
        lat: validCoords ? parsedLat : null,
        lng: validCoords ? parsedLng : null,
      },
      socialLinks: {
        facebook: facebook.trim(),
        instagram: instagram.trim(),
        youtube: youtube.trim(),
      },
    };

    updateConfig(nextConfig);
    if (isAuthorizedAdmin) {
      await saveBusinessConfigToFirestore(nextConfig).catch(() => {});
    }
    closeSettings();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-settings-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="shop-settings-title" className="font-display text-lg font-bold text-slate-900">
              {language === 'mr'
                ? 'दुकान संपर्क व माहिती सेटिंग्ज'
                : 'Shop Contact & Location Settings'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'mr'
                ? 'येथे आपला खरा फोन नंबर, वेळ व नकाशा स्थान अद्ययावत करा.'
                : 'Configure verified phone, WhatsApp, opening hours, and shop coordinates.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeSettings}
            aria-label="Close settings"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'mr' ? 'फोन नंबर (Call Now)' : 'Phone Number (Click-to-Call)'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'mr' ? 'WhatsApp नंबर' : 'WhatsApp Number'}
              </label>
              <input
                type="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="91XXXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {language === 'mr' ? 'ईमेल पत्ता (ऐच्छिक)' : 'Email Address (Optional)'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {language === 'mr' ? 'दुकानाची वेळ (Opening Hours)' : 'Opening Hours'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Mon–Sat (Marathi)
                </label>
                <input
                  type="text"
                  value={monSatHoursMr}
                  onChange={(e) => setMonSatHoursMr(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Mon–Sat (English)
                </label>
                <input
                  type="text"
                  value={monSatHoursEn}
                  onChange={(e) => setMonSatHoursEn(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Sunday (Marathi)
                </label>
                <input
                  type="text"
                  value={sunHoursMr}
                  onChange={(e) => setSunHoursMr(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Sunday (English)
                </label>
                <input
                  type="text"
                  value={sunHoursEn}
                  onChange={(e) => setSunHoursEn(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {language === 'mr' ? 'Google Maps स्थान' : 'Google Maps Location'}
            </h3>
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                {language === 'mr' ? 'शोध पत्ता (Place Search Query)' : 'Place Search Query'}
              </label>
              <input
                type="text"
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Latitude (Optional exact pin)
                </label>
                <input
                  type="text"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="e.g. 20.25..."
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Longitude (Optional exact pin)
                </label>
                <input
                  type="text"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="e.g. 75.77..."
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {language === 'mr' ? 'सोशल मीडिया दुवे (ऐच्छिक)' : 'Social Media Links (Optional)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="Facebook URL"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="Instagram URL"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="url"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="YouTube URL"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={aadhaarAuthorized}
                onChange={(e) => setAadhaarAuthorized(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-800"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                {language === 'mr'
                  ? 'अधिकृत आधार अपडेट केंद्र परवानगी सत्यापित आहे (केवळ प्रत्यक्ष अधिकृतता असल्यासच निवडा).'
                  : 'Official Aadhaar Update Center authorization is verified and active (enable strictly only if officially authorized).'}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                resetConfig();
                closeSettings();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'mr' ? 'मूळ स्थिती' : 'Reset Defaults'}</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={closeSettings}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {language === 'mr' ? 'रद्द करा' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{language === 'mr' ? 'जतन करा' : 'Save Details'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
