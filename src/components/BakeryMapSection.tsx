import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMapView,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  ExternalLink,
  LocateFixed,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl } from '../lib/catalogService';

const DEFAULT_SHOP_ADDRESS =
  '247 Ipaja Road, Lagos (by Opeki bus stop, by IKEDC/PHCN Ipaja - Alimosho, Lagos State, Nigeria)';
const DEFAULT_SHOP_MAP_QUERY = '247 Ipaja Road, Ipaja, Alimosho, Lagos, Nigeria';

function buildSearchMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// Initial Lagos viewport only used briefly until Place.searchByText resolves the shop location
const LAGOS_INITIAL_CENTER = { lat: 6.6018, lng: 3.3515 };

interface ResolvedShop {
  name: string;
  address: string;
  location: google.maps.LatLngLiteral;
  mapsUri: string;
  openSummary: string;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

interface OriginPoint {
  label: string;
  location: google.maps.LatLngLiteral;
  source: 'gps' | 'search';
}

function serializeLatLng(pt: google.maps.LatLngLiteral | null): string {
  if (!pt) return '';
  return `${pt.lat.toFixed(6)},${pt.lng.toFixed(6)}`;
}

function getDeliveryZone(distanceKm: number): {
  zone: string;
  window: string;
  note: string;
} {
  if (distanceKm <= 8) {
    return {
      zone: 'Express Ipaja & Alimosho Zone',
      window: 'Fastest Dispatch (Same-Day)',
      note: 'Closest to our bakehouse — ideal for fragile buttercream & fresh treat boxes.',
    };
  }
  if (distanceKm <= 20) {
    return {
      zone: 'Lagos Mainland Dispatch',
      window: 'Scheduled Same-Day Rider',
      note: 'Order before 12:00 PM for afternoon drop-off in climate-safe packaging.',
    };
  }
  return {
    zone: 'Extended Lagos / Island Zone',
    window: 'Chilled Van or Early Dispatch',
    note: 'Insulated packaging recommended — exact fee & arrival slot confirmed on WhatsApp.',
  };
}

function buildDirectionsUrl(
  destination: google.maps.LatLngLiteral | null,
  origin: OriginPoint | null,
  fallbackQuery: string,
): string {
  const destParam = destination ? `${destination.lat},${destination.lng}` : fallbackQuery;
  const params = new URLSearchParams({
    api: '1',
    destination: destParam,
    travelmode: 'driving',
  });
  if (origin) {
    params.set('origin', `${origin.location.lat},${origin.location.lng}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

// ---------------------------------------------------------------------------
// Modern Places (New) Autocomplete Input (with Session Token)
// ---------------------------------------------------------------------------
function CustomerLocationSearch({
  onSelectOrigin,
  onClearOrigin,
  hasOrigin,
}: {
  onSelectOrigin: (origin: OriginPoint) => void;
  onClearOrigin: () => void;
  hasOrigin: boolean;
}) {
  const placesLib = useMapsLibrary('places');
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastKeyRef = useRef<string | null>(null);

  const trimmed = inputValue.trim();

  useEffect(() => {
    if (!placesLib) return;
    if (trimmed.length < 2) {
      lastKeyRef.current = null;
      setSuggestions([]);
      setErrorMsg(null);
      setLoading(false);
      return;
    }

    if (lastKeyRef.current === trimmed) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastKeyRef.current = trimmed;

      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
      }

      setLoading(true);
      setErrorMsg(null);

      placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        includedRegionCodes: ['ng'],
        language: 'en',
        region: 'NG',
        locationBias: {
          center: LAGOS_INITIAL_CENTER,
          radius: 45000,
        },
        sessionToken: sessionTokenRef.current,
      })
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions ?? []);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          setSuggestions([]);
          setLoading(false);
          setErrorMsg('Address search is temporarily unavailable. Please try again.');
          console.error('Autocomplete failed:', err);
        });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed && lastKeyRef.current === trimmed) {
        lastKeyRef.current = null;
      }
    };
  }, [placesLib, trimmed]);

  const handlePick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!suggestion.placePrediction) return;
      const predictionText = suggestion.placePrediction.text?.text || 'Selected Location';
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        if (place.location) {
          onSelectOrigin({
            label: place.formattedAddress || predictionText,
            location: { lat: place.location.lat(), lng: place.location.lng() },
            source: 'search',
          });
          setInputValue(predictionText);
          setSuggestions([]);
        }
        sessionTokenRef.current = null;
        lastKeyRef.current = null;
      } catch (err: unknown) {
        console.error('Place detail fetch halted:', err);
        setErrorMsg('Could not resolve that location.');
      }
    },
    [onSelectOrigin],
  );

  return (
    <div className="relative flex-1 min-w-0">
      <div className="relative">
        <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type your Lagos area (e.g. Ikeja, Lekki, Ipaja)..."
          aria-label="Search your delivery area to measure distance from Probakes Creations"
          className="w-full pl-10 pr-9 py-3 rounded-xl border border-plum-border bg-white text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-royal"
        />
        {(inputValue || hasOrigin) && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              setSuggestions([]);
              onClearOrigin();
            }}
            aria-label="Clear location"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-royal"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {loading && (
        <div className="absolute z-30 mt-1.5 w-full rounded-xl bg-white border border-plum-border shadow-lg px-4 py-2.5 text-xs text-ink-muted">
          Searching locations in Nigeria...
        </div>
      )}

      {!loading && errorMsg && (
        <div className="mt-1.5 text-xs text-red-600">{errorMsg}</div>
      )}

      {!loading && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1.5 w-full rounded-xl bg-white border border-plum-border shadow-xl shadow-royal/10 overflow-hidden divide-y divide-plum-border max-h-60 overflow-y-auto">
          {suggestions.map((suggestion) => {
            const pred = suggestion.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || pred.text.text}>
                <button
                  type="button"
                  onClick={() => void handlePick(suggestion)}
                  className="w-full text-left px-4 py-2.5 text-sm text-ink hover:bg-orchid transition-colors flex items-start gap-2.5"
                >
                  <MapPin className="w-4 h-4 text-royal shrink-0 mt-0.5" />
                  <span className="leading-snug">{pred.text.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inner Map Controller: Resolves Shop via Places (New) & Draws Route Polyline
// ---------------------------------------------------------------------------
function BakeryMapCanvas({
  shop,
  shopQuery,
  fallbackAddress,
  fallbackMapsUrl,
  onShopResolved,
  onShopError,
  origin,
  onRouteComputed,
  onRouteStatus,
  recenterSignal,
}: {
  shop: ResolvedShop | null;
  shopQuery: string;
  fallbackAddress: string;
  fallbackMapsUrl: string;
  onShopResolved: (resolved: ResolvedShop) => void;
  onShopError: (message: string | null) => void;
  origin: OriginPoint | null;
  onRouteComputed: (summary: RouteSummary | null) => void;
  onRouteStatus: (status: { loading: boolean; error: string | null }) => void;
  recenterSignal: number;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  // Start closed so the shop pin and route stay clearly visible on smaller mobile screens
  const [infoOpen, setInfoOpen] = useState(false);

  const lastLookedUpQueryRef = useRef<string | null>(null);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastRouteKeyRef = useRef<string | null>(null);
  const inFlightRouteRef = useRef<{ key: string } | null>(null);

  const onShopResolvedRef = useRef(onShopResolved);
  const onShopErrorRef = useRef(onShopError);
  const onRouteComputedRef = useRef(onRouteComputed);
  const onRouteStatusRef = useRef(onRouteStatus);

  useEffect(() => {
    onShopResolvedRef.current = onShopResolved;
    onShopErrorRef.current = onShopError;
    onRouteComputedRef.current = onRouteComputed;
    onRouteStatusRef.current = onRouteStatus;
  });

  // Allow user to smoothly recenter back onto the shop pin from the in-app button
  useEffect(() => {
    if (!map || !shop || recenterSignal === 0) return;
    map.panTo(shop.location);
    map.setZoom(15);
  }, [map, shop, recenterSignal]);

  // 1) Look up Probakes Creations live via Place.searchByText using the admin-configured address.
  // Tracks lastLookedUpQueryRef so address changes re-resolve while failed queries never auto-retry.
  useEffect(() => {
    if (!placesLib || !map || !shopQuery) return;
    if (lastLookedUpQueryRef.current === shopQuery) return;
    lastLookedUpQueryRef.current = shopQuery;

    let cancelled = false;

    placesLib.Place.searchByText({
      textQuery: shopQuery,
      fields: [
        'id',
        'displayName',
        'formattedAddress',
        'location',
        'googleMapsURI',
        'regularOpeningHours',
      ],
      region: 'NG',
      maxResultCount: 1,
    })
      .then((res) => {
        if (cancelled) return;
        const found = res.places?.[0];
        if (!found?.location) {
          onShopErrorRef.current(
            'Could not find an exact pin for this address yet. Tap Open on Google Maps to view directions.',
          );
          return;
        }
        const loc = { lat: found.location.lat(), lng: found.location.lng() };
        const hoursText = found.regularOpeningHours?.weekdayDescriptions?.[0]
          ? 'Open daily (check hours on Google Maps)'
          : 'Open 24 hours';
        onShopResolvedRef.current({
          name: 'Probakes Creations Cakes',
          address: fallbackAddress || found.formattedAddress || DEFAULT_SHOP_ADDRESS,
          location: loc,
          mapsUri: found.googleMapsURI || fallbackMapsUrl,
          openSummary: hoursText,
        });
        onShopErrorRef.current(null);
        map.panTo(loc);
        map.setZoom(15);
      })
      .catch((err: unknown) => {
        // Do not auto-retry failed requests
        console.error('Bakery Place lookup failed:', err);
        onShopErrorRef.current(
          'Live pin lookup is temporarily busy. You can still explore Lagos on the map or tap Open on Google Maps.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, shopQuery, fallbackAddress, fallbackMapsUrl]);

  // 2) Compute driving route & draw Royal Purple polyline when origin & shop exist
  const originKey = serializeLatLng(origin?.location ?? null);
  const shopKey = serializeLatLng(shop?.location ?? null);

  useEffect(() => {
    if (!originKey || !shopKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastRouteKeyRef.current = null;
      onRouteComputedRef.current(null);
      onRouteStatusRef.current({ loading: false, error: null });
      return;
    }

    if (!routesLib || !map || !origin || !shop) return;

    const routeKey = `${originKey}->${shopKey}:DRIVING`;
    if (lastRouteKeyRef.current === routeKey || inFlightRouteRef.current?.key === routeKey) {
      return;
    }

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    inFlightRouteRef.current = { key: routeKey };

    let cancelled = false;
    onRouteStatusRef.current({ loading: true, error: null });

    routesLib.Route.computeRoutes({
      origin: origin.location,
      destination: shop.location,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({ routes }) => {
        if (cancelled) return;
        inFlightRouteRef.current = null;
        lastRouteKeyRef.current = routeKey;
        onRouteStatusRef.current({ loading: false, error: null });

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onRouteComputedRef.current(null);
          onRouteStatusRef.current({
            loading: false,
            error: 'No driving route found between these two locations.',
          });
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#8A00C2',
            strokeWeight: 6,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, { top: 44, right: 28, bottom: 44, left: 28 });
        }

        onRouteComputedRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        inFlightRouteRef.current = null;
        lastRouteKeyRef.current = routeKey;
        onRouteComputedRef.current(null);
        onRouteStatusRef.current({
          loading: false,
          error: 'Could not calculate live route right now. Use Google Maps Directions below.',
        });
        console.error('Route computation failed:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, shopKey, origin, shop]);

  // Clean up polylines on unmount
  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return (
    <>
      {shop && (
        <AdvancedMarker
          position={shop.location}
          title={shop.name}
          onClick={() => setInfoOpen(true)}
        >
          <Pin
            background="#8A00C2"
            borderColor="#35094A"
            glyphColor="#FF55F0"
            scale={1.25}
          />
        </AdvancedMarker>
      )}

      {shop && infoOpen && (
        <InfoWindow
          position={shop.location}
          onCloseClick={() => setInfoOpen(false)}
          pixelOffset={[0, -40]}
        >
          <div className="p-1 max-w-[220px] font-body text-ink space-y-1">
            <p className="font-display text-sm font-bold text-royal-deep leading-snug">
              {shop.name}
            </p>
            <p className="text-xs text-ink-muted leading-snug">{shop.address}</p>
            <a
              href={shop.mapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline pt-0.5"
            >
              Open in Google Maps
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}

      {origin && (
        <AdvancedMarker position={origin.location} title={origin.label}>
          <Pin
            background="#FF55F0"
            borderColor="#8A00C2"
            glyphColor="#35094A"
            scale={1.05}
          />
        </AdvancedMarker>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Public Brand-Aligned Bakery Locator & Distance Finder Section
// ---------------------------------------------------------------------------
export default function BakeryMapSection() {
  const { siteConfig } = useCatalog();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [shop, setShop] = useState<ResolvedShop | null>(null);
  const [shopError, setShopError] = useState<string | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [origin, setOrigin] = useState<OriginPoint | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeStatus, setRouteStatus] = useState<{ loading: boolean; error: string | null }>({
    loading: false,
    error: null,
  });
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Location services are not supported in this browser. Type your area instead.');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setOrigin({
          label: 'Your current location',
          location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          source: 'gps',
        });
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Location access was declined. Type any Lagos area in the box above instead.');
        } else {
          setGeoError('Could not detect your location right now. Type your Lagos area instead.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const handleClearOrigin = () => {
    setOrigin(null);
    setRouteSummary(null);
    setGeoError(null);
    setRouteStatus({ loading: false, error: null });
  };

  const distanceKm = routeSummary ? routeSummary.distanceMeters / 1000 : null;
  const durationMin = routeSummary ? Math.max(1, Math.round(routeSummary.durationMillis / 60000)) : null;
  const zoneInfo = distanceKm !== null ? getDeliveryZone(distanceKm) : null;

  const displayAddress = siteConfig.shopAddress?.trim() || DEFAULT_SHOP_ADDRESS;
  const activeMapQuery = siteConfig.shopMapQuery?.trim() || DEFAULT_SHOP_MAP_QUERY;
  const fallbackMapsUrl = buildSearchMapsUrl(activeMapQuery);

  const directionsUrl = buildDirectionsUrl(shop?.location ?? null, origin, activeMapQuery);
  const mapsListingUrl = fallbackMapsUrl;

  const whatsappLocationMsg =
    distanceKm !== null && origin
      ? `Hi ${siteConfig.businessName}! I checked my distance on your map: I'm about ${distanceKm.toFixed(1)} km (${durationMin} mins drive) from your shop at ${displayAddress} (coming from ${origin.label}). Please confirm delivery fee & available slot!`
      : `Hi ${siteConfig.businessName}! Please share delivery availability from your bakehouse at ${displayAddress}.`;

  const whatsappUrl = buildWhatsAppUrl(siteConfig.whatsappNumber, whatsappLocationMsg);

  return (
    <section id="find-us" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
            Visit Our Bakehouse
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-royal-deep">
            Find Us &amp; Check Your{' '}
            <span className="font-calligraphy font-normal text-royal">Distance</span>
          </h2>
          <p className="text-sm sm:text-base text-ink-muted mt-2 max-w-2xl">
            See how close you are to our Lagos patisserie, preview your driving route, and check
            your estimated delivery zone before you order.
          </p>
        </div>
        <a
          href={mapsListingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orchid border border-plum-border text-royal font-semibold text-sm hover:bg-blush-pop transition-colors self-start md:self-auto shrink-0"
        >
          <ExternalLink className="w-4 h-4" />
          Open on Google Maps
        </a>
      </div>

      {apiKey ? (
        <APIProvider apiKey={apiKey} language="en" region="NG">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Controls & Info (below map on mobile so phone users see the live map immediately) */}
            <div className="order-2 lg:order-1 lg:col-span-5 rounded-3xl border border-plum-border bg-gradient-to-b from-white to-orchid/40 p-6 flex flex-col gap-5">
              <div className="space-y-3 pb-5 border-b border-plum-border">
                <h3 className="font-display text-2xl font-bold text-royal-deep">
                  {shop?.name || 'Probakes Creations Cakes'}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-royal">
                  Patisserie &amp; Cake Shop
                </p>
                <div className="space-y-2.5 pt-1 text-sm text-ink">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-royal shrink-0 mt-0.5" />
                    <span>{displayAddress}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-royal shrink-0" />
                    <span>{shop?.openSummary || 'Open 24 hours'}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-royal shrink-0" />
                    <a
                      href={`tel:${siteConfig.telephone.replace(/\s+/g, '')}`}
                      className="hover:text-royal font-medium"
                    >
                      {siteConfig.telephone}
                    </a>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold text-royal-deep">
                  Measure Distance From Your Location
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <CustomerLocationSearch
                    onSelectOrigin={(pt) => {
                      setGeoError(null);
                      setOrigin(pt);
                    }}
                    onClearOrigin={handleClearOrigin}
                    hasOrigin={Boolean(origin)}
                  />
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={geoLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-royal text-white text-xs sm:text-sm font-semibold hover:bg-royal-dark transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <LocateFixed className="w-4 h-4" />
                    {geoLoading ? 'Locating...' : 'Use GPS'}
                  </button>
                </div>
                <p className="text-[11px] text-ink-muted">
                  Location is only used inside your browser to measure distance and draw your
                  route. Click the X anytime to clear.
                </p>
                {geoError && <p className="text-xs text-red-600">{geoError}</p>}
                {routeStatus.loading && (
                  <div className="rounded-2xl bg-orchid border border-plum-border p-4 text-xs font-medium text-royal">
                    Calculating live driving distance &amp; route...
                  </div>
                )}
                {routeStatus.error && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-700">
                    {routeStatus.error}
                  </div>
                )}
              </div>

              {distanceKm !== null && durationMin !== null && zoneInfo && (
                <div className="rounded-2xl bg-white border border-royal/25 shadow-sm p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3 pb-3 border-b border-plum-border">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                        Driving Distance
                      </p>
                      <p className="font-display text-2xl font-bold text-royal tabular-nums">
                        {distanceKm.toFixed(1)} km
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                        Est. Drive Time
                      </p>
                      <p className="font-display text-2xl font-bold text-royal-deep tabular-nums">
                        ~{durationMin} min
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-royal flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" />
                      {zoneInfo.zone}
                    </p>
                    <p className="text-xs font-medium text-royal-deep">{zoneInfo.window}</p>
                    <p className="text-[11px] text-ink-muted leading-relaxed">{zoneInfo.note}</p>
                  </div>
                </div>
              )}

              <div className="mt-auto pt-2 flex flex-col sm:flex-row gap-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blush-pop border border-frosting/40 text-royal-deep text-sm font-semibold hover:bg-orchid transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-royal" />
                  Confirm Delivery
                </a>
              </div>
            </div>

            {/* Interactive Brand-Aligned Google Map (shown first on mobile) */}
            <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col">
              <div
                className="rounded-3xl overflow-hidden border border-plum-border shadow-lg shadow-royal/10 bg-orchid h-[360px] min-h-[340px] sm:h-[440px] lg:h-[460px] w-full relative"
                style={{ touchAction: 'pan-x pan-y' }}
              >
                <GoogleMapView
                  mapId="DEMO_MAP_ID"
                  defaultCenter={LAGOS_INITIAL_CENTER}
                  defaultZoom={12}
                  gestureHandling="greedy"
                  mapTypeControl={false}
                  streetViewControl={false}
                  fullscreenControl={true}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="w-full h-full"
                  style={{ width: '100%', height: '100%', minHeight: '340px' }}
                >
                  <BakeryMapCanvas
                    shop={shop}
                    shopQuery={activeMapQuery}
                    fallbackAddress={displayAddress}
                    fallbackMapsUrl={fallbackMapsUrl}
                    onShopResolved={setShop}
                    onShopError={setShopError}
                    origin={origin}
                    onRouteComputed={setRouteSummary}
                    onRouteStatus={setRouteStatus}
                    recenterSignal={recenterSignal}
                  />
                </GoogleMapView>

                {shop && (
                  <button
                    type="button"
                    onClick={() => setRecenterSignal((n) => n + 1)}
                    className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-plum-border shadow text-xs font-semibold text-royal-deep hover:bg-orchid transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-royal" />
                    Center on Shop
                  </button>
                )}
              </div>
              {shopError && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 mt-2">
                  {shopError}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-[11px] text-ink-muted">
                <span>Tap the purple pin for shop details · Use one finger to drag &amp; pinch to zoom.</span>
                <span className="text-right">
                  Google Maps Platform · Routes &amp; times are estimates.
                </span>
              </div>
            </div>
          </div>
        </APIProvider>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="order-2 lg:order-1 lg:col-span-5 rounded-3xl border border-plum-border bg-gradient-to-b from-white to-orchid/40 p-6 flex flex-col gap-5">
            <div className="space-y-3 pb-5 border-b border-plum-border">
              <h3 className="font-display text-2xl font-bold text-royal-deep">
                Probakes Creations Cakes
              </h3>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-royal">
                Patisserie &amp; Cake Shop
              </p>
              <div className="space-y-2.5 pt-1 text-sm text-ink">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-royal shrink-0 mt-0.5" />
                  <span>{displayAddress}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-royal shrink-0" />
                  <span>Open 24 hours</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-royal shrink-0" />
                  <a
                    href={`tel:${siteConfig.telephone.replace(/\s+/g, '')}`}
                    className="hover:text-royal font-medium"
                  >
                    {siteConfig.telephone}
                  </a>
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-orchid/70 border border-plum-border p-4 text-xs text-ink-muted">
              Interactive map preview requires <code>VITE_GOOGLE_MAPS_API_KEY</code> in your
              deployment environment variables. You can still open our exact bakery location and
              directions directly in Google Maps below.
            </div>

            <div className="mt-auto pt-2 flex flex-col sm:flex-row gap-2.5">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors"
              >
                <Navigation className="w-4 h-4" />
                Get Directions
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blush-pop border border-frosting/40 text-royal-deep text-sm font-semibold hover:bg-orchid transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-royal" />
                Confirm Delivery
              </a>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col">
            <div className="rounded-3xl overflow-hidden border border-plum-border shadow-lg shadow-royal/10 bg-orchid h-[340px] sm:h-[440px] w-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white border border-plum-border flex items-center justify-center text-royal shadow-sm">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="font-display text-2xl font-bold text-royal-deep">
                  Probakes Creations Cakes
                </h3>
                <p className="text-sm text-ink-muted">{displayAddress}</p>
              </div>
              <a
                href={fallbackMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                View Pin on Google Maps
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
