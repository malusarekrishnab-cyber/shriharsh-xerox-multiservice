import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  InfoWindow,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {ExternalLink, MapPin, Settings} from 'lucide-react';
import {Component, ErrorInfo, ReactNode, useCallback, useEffect, useState} from 'react';
import {useBusinessConfig} from '../context/BusinessConfigContext';
import {useLanguage} from '../context/LanguageContext';

const MAPS_API_KEY = (import.meta.env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();
const MAPS_LIBRARIES: string[] = ['places', 'marker'];

class MapErrorBoundary extends Component<
  {fallback: ReactNode; children: ReactNode},
  {hasError: boolean}
> {
  state = {hasError: false};

  static getDerivedStateFromError() {
    return {hasError: true};
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Fallback UI handles display gracefully
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ResolvedPoint {
  lat: number;
  lng: number;
  title: string;
  formattedAddress?: string;
  isConfiguredExact: boolean;
}

function InteractiveMapContent() {
  const {language, t} = useLanguage();
  const {config, openSettings} = useBusinessConfig();
  const status = useApiLoadingStatus();
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolvedPoint, setResolvedPoint] = useState<ResolvedPoint | null>(() => {
    if (config.mapLocation.lat !== null && config.mapLocation.lng !== null) {
      return {
        lat: config.mapLocation.lat,
        lng: config.mapLocation.lng,
        title: language === 'mr' ? config.marathiName : config.englishName,
        formattedAddress: t(config.address),
        isConfiguredExact: true,
      };
    }
    return null;
  });
  const [lookupError, setLookupError] = useState(false);

  // Sync if user configures exact lat/lng
  useEffect(() => {
    if (config.mapLocation.lat !== null && config.mapLocation.lng !== null) {
      const next: ResolvedPoint = {
        lat: config.mapLocation.lat,
        lng: config.mapLocation.lng,
        title: language === 'mr' ? config.marathiName : config.englishName,
        formattedAddress: t(config.address),
        isConfiguredExact: true,
      };
      setResolvedPoint(next);
      setLookupError(false);
      if (map) {
        map.panTo({lat: next.lat, lng: next.lng});
        map.setZoom(15);
      }
      return;
    }

    if (!placesLib) return;

    let cancelled = false;
    placesLib.Place.searchByText({
      textQuery: config.mapLocation.placeQuery,
      fields: ['displayName', 'formattedAddress', 'location'],
      maxResultCount: 1,
    })
      .then(
        (res: {
          places?: Array<{
            location?: {lat: () => number; lng: () => number} | null;
            formattedAddress?: string | null;
          }>;
        }) => {
          if (cancelled) return;
          const first = res.places?.[0];
        if (first?.location) {
          const lat = first.location.lat();
          const lng = first.location.lng();
          setResolvedPoint({
            lat,
            lng,
            title: language === 'mr' ? config.marathiName : config.englishName,
            formattedAddress: first.formattedAddress || t(config.address),
            isConfiguredExact: false,
          });
          setLookupError(false);
          if (map) {
            map.panTo({lat, lng});
            map.setZoom(13);
          }
        } else {
          setLookupError(true);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [
    config.mapLocation.lat,
    config.mapLocation.lng,
    config.mapLocation.placeQuery,
    config.marathiName,
    config.englishName,
    config.address,
    language,
    placesLib,
    map,
    t,
  ]);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);

  const externalMapsUrl =
    resolvedPoint !== null
      ? `https://www.google.com/maps/search/?api=1&query=${resolvedPoint.lat},${resolvedPoint.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.mapLocation.placeQuery)}`;

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE ||
    lookupError
  ) {
    return (
      <div className="h-[360px] rounded-xl border border-slate-200 bg-slate-100 p-6 flex flex-col items-center justify-center text-center">
        <MapPin className="w-8 h-8 text-blue-800 mb-3" aria-hidden="true" />
        <p className="font-semibold text-slate-900">
          {language === 'mr' ? config.marathiName : config.englishName}
        </p>
        <p className="text-sm text-slate-600 mt-1 max-w-md">{t(config.address)}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors"
          >
            <span>{language === 'mr' ? 'Google Maps वर पहा' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={openSettings}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'mr' ? 'लोकेशन सेट करा' : 'Configure Location'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative h-[360px] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
        {!resolvedPoint ? (
          <div className="h-full w-full flex items-center justify-center text-sm text-slate-600">
            {language === 'mr' ? 'नकाशा लोड होत आहे...' : 'Loading shop location map...'}
          </div>
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{lat: resolvedPoint.lat, lng: resolvedPoint.lng}}
            defaultZoom={resolvedPoint.isConfiguredExact ? 15 : 13}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{width: '100%', height: '100%'}}
          >
            <AdvancedMarker
              ref={markerRef}
              position={{lat: resolvedPoint.lat, lng: resolvedPoint.lng}}
              title={resolvedPoint.title}
              onClick={() => setInfoOpen(true)}
            >
              <Pin background="#1e40af" borderColor="#1e3a8a" glyphColor="#ffffff" />
            </AdvancedMarker>

            {infoOpen && marker && (
              <InfoWindow anchor={marker} maxWidth={260} onCloseClick={handleCloseInfo}>
                <div className="p-1 text-slate-900 space-y-1">
                  <p className="font-semibold text-sm">{resolvedPoint.title}</p>
                  <p className="text-xs text-slate-600">
                    {resolvedPoint.formattedAddress || t(config.address)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {resolvedPoint.isConfiguredExact
                      ? language === 'mr'
                        ? 'दुकानाचे निश्चित केलेले स्थान'
                        : 'Configured exact shop pin'
                      : language === 'mr'
                        ? 'कोठारा / भोकरदन परिसर (अचूक पिन सेटिंग्जमधून सेट करा)'
                        : 'Area location (set exact pin in Shop Settings)'}
                  </p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <span>
          {resolvedPoint && !resolvedPoint.isConfiguredExact
            ? language === 'mr'
              ? 'टीप: सध्या गाव परिसर दाखवला आहे. दुकानदार सेटिंग्जमधून अचूक अक्षांश-रेखांश सेट करू शकतात.'
              : 'Showing village area via Places search. Shop owner can configure exact coordinates in Settings.'
            : t(config.mapLocation.label)}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openSettings}
            className="inline-flex items-center gap-1.5 font-medium text-blue-800 hover:underline cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === 'mr' ? 'स्थान बदला' : 'Edit Location'}</span>
          </button>
          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-blue-800 hover:underline"
          >
            <span>{language === 'mr' ? 'दिशा पहा' : 'Directions'}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function ShopLocationMap() {
  const {language, t} = useLanguage();
  const {config, openSettings} = useBusinessConfig();
  const [apiLoadFailed, setApiLoadFailed] = useState(false);

  const handleApiError = useCallback(() => {
    setApiLoadFailed(true);
  }, []);

  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    config.mapLocation.placeQuery
  )}`;

  const fallbackCard = (
    <div className="h-[360px] rounded-xl border border-slate-200 bg-slate-100 p-6 flex flex-col items-center justify-center text-center">
      <MapPin className="w-8 h-8 text-blue-800 mb-3" aria-hidden="true" />
      <p className="font-semibold text-slate-900">
        {language === 'mr' ? config.marathiName : config.englishName}
      </p>
      <p className="text-sm text-slate-600 mt-1 max-w-md">{t(config.address)}</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors"
        >
          <span>{language === 'mr' ? 'Google Maps वर पहा' : 'Open in Google Maps'}</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={openSettings}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span>{language === 'mr' ? 'लोकेशन सेट करा' : 'Configure Location'}</span>
        </button>
      </div>
    </div>
  );

  if (!MAPS_API_KEY || apiLoadFailed) {
    return fallbackCard;
  }

  return (
    <MapErrorBoundary fallback={fallbackCard}>
      <APIProvider
        apiKey={MAPS_API_KEY}
        libraries={MAPS_LIBRARIES}
        language="en"
        region="IN"
        onError={handleApiError}
      >
        <InteractiveMapContent />
      </APIProvider>
    </MapErrorBoundary>
  );
}
