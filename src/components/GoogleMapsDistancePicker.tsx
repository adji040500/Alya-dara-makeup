import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import L from 'leaflet';
import {
  Search,
  Navigation,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  LocateFixed,
} from 'lucide-react';
import {
  TollSegmentItem,
  detectPassedTollSegments,
  TransportFormulaMode,
  TransportBreakdown,
  STUDIO_ORIGIN_COORDS,
  STUDIO_ORIGIN_MAPS_URL,
  formatIDR,
} from '../data/makeupData';

export interface AccurateRouteResult {
  destinationName: string;
  destinationFormattedAddress: string;
  oneWayDistanceKm: number;
  roundTripDistanceKm: number;
  durationMinutes: number;
  roundTripDurationMinutes: number;
  routeSummary: string;
  detectedTollRoad: boolean;
  passedTollSegments: TollSegmentItem[];
  totalOneWayTollFare: number;
  totalRoundTripTollFare: number;
}

export interface GoogleMapsDistancePickerProps {
  originAddress?: string;
  originName?: string;
  currentOneWayKm?: number;
  initialDestinationAddress?: string;
  useTollRoute?: boolean;
  onToggleTollRoute?: (useToll: boolean) => void;
  onRouteCalculated: (result: AccurateRouteResult) => void;
  activeFormulaMode?: TransportFormulaMode;
  onSelectFormulaMode?: (mode: TransportFormulaMode) => void;
  selectedTollSegmentIds?: string[];
  onToggleTollSegmentId?: (segmentId: string) => void;
  liveBreakdown?: TransportBreakdown;
}

interface OsmPlaceSuggestion {
  id: string;
  mainText: string;
  secondaryText: string;
  fullAddress: string;
  lat: number;
  lng: number;
  searchKey?: string;
}

// Home Studio Starting Point Coordinates: https://maps.app.goo.gl/dqLqTwjUHcTP2wyZ7
// Grogol, Kec. Limo, Kota Depok, Jawa Barat 16515 (Cinere Park View, Depok)
const ORIGIN_COORDS = {
  lat: STUDIO_ORIGIN_COORDS.lat,
  lng: STUDIO_ORIGIN_COORDS.lng,
};

// Client-side memory cache for remote search results so repeated typing never re-fetches
const clientOsmSearchCache = new Map<string, OsmPlaceSuggestion[]>();

// Curated Jabodetabek & Jawa Barat quick-match directory with pre-indexed searchKey for 0ms instant filtering
const RAW_LOCAL_GAZETTEER: OsmPlaceSuggestion[] = [
  {
    id: 'local-studio-origin-cinere-park-view',
    mainText: 'Titik Awal Studio — Cinere Park View (Grogol, Limo)',
    secondaryText: 'Grogol, Kec. Limo, Kota Depok, Jawa Barat 16515',
    fullAddress: 'Cinere Park View, Grogol, Kec. Limo, Kota Depok, Jawa Barat 16515',
    lat: -6.3794494,
    lng: 106.7854156,
  },
  {
    id: 'local-cinere-bellevue',
    mainText: 'Cinere Bellevue Mall / Pangkalan Jati',
    secondaryText: 'Kec. Cinere, Kota Depok, Jawa Barat',
    fullAddress: 'Cinere Bellevue, Jl. Cinere Raya, Pangkalan Jati, Kec. Cinere, Depok',
    lat: -6.3248,
    lng: 106.7832,
  },
  {
    id: 'local-gandul-cinere',
    mainText: 'Kelurahan Gandul & Bukit Cinere Indah',
    secondaryText: 'Kec. Cinere, Kota Depok, Jawa Barat',
    fullAddress: 'Bukit Cinere Indah, Gandul, Kec. Cinere, Kota Depok',
    lat: -6.3365,
    lng: 106.7921,
  },
  {
    id: 'local-limo-meruyung',
    mainText: 'Limo & Meruyung (Masjid Kubah Emas)',
    secondaryText: 'Kec. Limo, Kota Depok, Jawa Barat',
    fullAddress: 'Jl. Meruyung Raya, Kec. Limo, Kota Depok',
    lat: -6.3532,
    lng: 106.7745,
  },
  {
    id: 'local-pondok-labu',
    mainText: 'Pondok Labu & Karang Tengah',
    secondaryText: 'Cilandak, Jakarta Selatan',
    fullAddress: 'Jl. RS Fatmawati / Pondok Labu, Cilandak, Jakarta Selatan',
    lat: -6.3115,
    lng: 106.7942,
  },
  {
    id: 'local-lebak-bulus',
    mainText: 'Lebak Bulus & Poins Square',
    secondaryText: 'Cilandak, Jakarta Selatan',
    fullAddress: 'Lebak Bulus, Cilandak, Jakarta Selatan',
    lat: -6.2894,
    lng: 106.7745,
  },
  {
    id: 'local-pondok-cabe',
    mainText: 'Pondok Cabe & Cirendeu',
    secondaryText: 'Pamulang / Ciputat Timur, Tangerang Selatan',
    fullAddress: 'Jl. Pondok Cabe Raya, Cirendeu, Tangerang Selatan',
    lat: -6.3372,
    lng: 106.7581,
  },
  {
    id: 'local-pamulang-ciputat',
    mainText: 'Pamulang, Ciputat & UIN Syarif Hidayatullah',
    secondaryText: 'Tangerang Selatan, Banten',
    fullAddress: 'Jl. Ir. H. Juanda Ciputat / Pamulang, Tangerang Selatan',
    lat: -6.3185,
    lng: 106.7462,
  },
  {
    id: 'local-ciganjur-jagakarsa',
    mainText: 'Ciganjur & Jagakarsa (Moh. Kahfi 1 & 2)',
    secondaryText: 'Jagakarsa, Jakarta Selatan',
    fullAddress: 'Jl. Moh. Kahfi 1, Ciganjur, Jagakarsa, Jakarta Selatan',
    lat: -6.3388,
    lng: 106.8142,
  },
  {
    id: 'local-lenteng-agung-pasarminggu',
    mainText: 'Lenteng Agung, Tanjung Barat & Pasar Minggu',
    secondaryText: 'Jakarta Selatan',
    fullAddress: 'Jl. Raya Pasar Minggu / Tanjung Barat, Jakarta Selatan',
    lat: -6.2942,
    lng: 106.8425,
  },
  {
    id: 'local-margonda-depok',
    mainText: 'Margonda Raya, Beji & Margo City Depok',
    secondaryText: 'Kec. Beji / Pancoran Mas, Kota Depok',
    fullAddress: 'Jl. Margonda Raya, Kemiri Muka, Kec. Beji, Kota Depok',
    lat: -6.3728,
    lng: 106.8342,
  },
  {
    id: 'local-sawangan-depok',
    mainText: 'Sawangan, Bojongsari & Telaga Golf Sawangan',
    secondaryText: 'Kec. Sawangan, Kota Depok, Jawa Barat',
    fullAddress: 'Jl. Raya Muchtar, Sawangan, Kota Depok',
    lat: -6.4025,
    lng: 106.7689,
  },
  {
    id: 'local-cimanggis-sukmajaya',
    mainText: 'Cimanggis, Sukmajaya & Juanda Depok',
    secondaryText: 'Kota Depok, Jawa Barat',
    fullAddress: 'Jl. Ir. H. Juanda / Sukmajaya, Kota Depok',
    lat: -6.3812,
    lng: 106.8541,
  },
  {
    id: 'local-kemang-jaksel',
    mainText: 'Kemang, Bangka & Ampera',
    secondaryText: 'Mampang Prapatan, Jakarta Selatan',
    fullAddress: 'Jl. Kemang Raya, Bangka, Mampang Prapatan, Jakarta Selatan',
    lat: -6.2607,
    lng: 106.8134,
  },
  {
    id: 'local-kebayoran-baru',
    mainText: 'Kebayoran Baru (Wijaya, Senopati, Dharmawangsa, Blok M)',
    secondaryText: 'Kebayoran Baru, Jakarta Selatan',
    fullAddress: 'Jl. Wijaya II / Dharmawangsa, Kebayoran Baru, Jakarta Selatan',
    lat: -6.2442,
    lng: 106.8038,
  },
  {
    id: 'local-pondok-indah',
    mainText: 'Pondok Indah, Radio Dalam & Tanah Kusir',
    secondaryText: 'Kebayoran Lama, Jakarta Selatan',
    fullAddress: 'Metro Pondok Indah, Kebayoran Lama, Jakarta Selatan',
    lat: -6.2655,
    lng: 106.7843,
  },
  {
    id: 'local-cilandak-cipete',
    mainText: 'Cilandak, Cipete & Fatmawati',
    secondaryText: 'Cilandak, Jakarta Selatan',
    fullAddress: 'Jl. Pangeran Antasari / Cipete, Cilandak, Jakarta Selatan',
    lat: -6.2775,
    lng: 106.8055,
  },
  {
    id: 'local-tebet-pancoran',
    mainText: 'Tebet, Pancoran, Kalibata & Kuningan Timur',
    secondaryText: 'Tebet / Pancoran, Jakarta Selatan',
    fullAddress: 'Jl. Tebet Barat Dalam, Tebet, Jakarta Selatan',
    lat: -6.2421,
    lng: 106.8512,
  },
  {
    id: 'local-senayan-mulia',
    mainText: 'Senayan, GBK, Hotel Mulia & Fairmont',
    secondaryText: 'Tanah Abang, Jakarta Pusat',
    fullAddress: 'Jl. Asia Afrika, Gelora Senayan, Jakarta Pusat',
    lat: -6.2165,
    lng: 106.7995,
  },
  {
    id: 'local-kuningan-setiabudi',
    mainText: 'Kuningan, Mega Kuningan, Rasuna Said & Setiabudi',
    secondaryText: 'Setiabudi, Jakarta Selatan',
    fullAddress: 'Kawasan Mega Kuningan, Setiabudi, Jakarta Selatan',
    lat: -6.2278,
    lng: 106.8268,
  },
  {
    id: 'local-menteng-thamrin',
    mainText: 'Menteng, Sudirman, Thamrin & Tanah Abang',
    secondaryText: 'Menteng, Jakarta Pusat',
    fullAddress: 'Jl. HOS. Cokroaminoto, Menteng, Jakarta Pusat',
    lat: -6.1964,
    lng: 106.8315,
  },
  {
    id: 'local-bintaro-sektor9',
    mainText: 'Bintaro Jaya (Sektor 1 – Sektor 9) & Pesanggrahan',
    secondaryText: 'Pondok Aren, Tangerang Selatan',
    fullAddress: 'Bintaro Jaya Sektor 9, Pondok Aren, Tangerang Selatan',
    lat: -6.2798,
    lng: 106.7165,
  },
  {
    id: 'local-bsd-serpong',
    mainText: 'BSD City, Serpong & ICE BSD',
    secondaryText: 'Serpong / Pagedangan, Tangerang',
    fullAddress: 'BSD City, Serpong, Tangerang Selatan, Banten',
    lat: -6.3016,
    lng: 106.6534,
  },
  {
    id: 'local-alam-sutera',
    mainText: 'Alam Sutera, Gading Serpong & Karawaci',
    secondaryText: 'Pinang / Serpong Utara, Tangerang',
    fullAddress: 'Kawasan Alam Sutera, Serpong Utara, Tangerang',
    lat: -6.2241,
    lng: 106.6528,
  },
  {
    id: 'local-puri-indah-jakbar',
    mainText: 'Puri Indah, Kebon Jeruk, Meruya & Tomang',
    secondaryText: 'Kembangan / Kebon Jeruk, Jakarta Barat',
    fullAddress: 'Puri Indah, Kembangan, Jakarta Barat',
    lat: -6.1882,
    lng: 106.7385,
  },
  {
    id: 'local-pik-pluit',
    mainText: 'Pantai Indah Kapuk (PIK 1 & PIK 2), Muara Karang & Pluit',
    secondaryText: 'Penjaringan, Jakarta Utara',
    fullAddress: 'Pantai Indah Kapuk (PIK), Penjaringan, Jakarta Utara',
    lat: -6.1095,
    lng: 106.7418,
  },
  {
    id: 'local-kelapa-gading',
    mainText: 'Kelapa Gading, Sunter & Kemayoran',
    secondaryText: 'Kelapa Gading, Jakarta Utara',
    fullAddress: 'Jl. Boulevard Raya, Kelapa Gading, Jakarta Utara',
    lat: -6.1574,
    lng: 106.9082,
  },
  {
    id: 'local-rawamangun-jaktim',
    mainText: 'Rawamangun, Pulomas, Duren Sawit & Jatinegara',
    secondaryText: 'Jakarta Timur',
    fullAddress: 'Rawamangun, Pulo Gadung, Jakarta Timur',
    lat: -6.1956,
    lng: 106.8856,
  },
  {
    id: 'local-halim-cawang-cililitan',
    mainText: 'Halim Perdanakusuma, Cawang, Kramat Jati & TMII',
    secondaryText: 'Makasar / Kramat Jati, Jakarta Timur',
    fullAddress: 'Halim Perdanakusuma / Cawang, Jakarta Timur',
    lat: -6.2658,
    lng: 106.8842,
  },
  {
    id: 'local-cibubur-kotawisata',
    mainText: 'Cibubur, Kota Wisata, CitraGran & Ciracas',
    secondaryText: 'Cimanggis / Gunung Putri / Jakarta Timur',
    fullAddress: 'Kota Wisata Cibubur, Jl. Alternatif Cibubur',
    lat: -6.3782,
    lng: 106.9542,
  },
  {
    id: 'local-bekasi-summarecon',
    mainText: 'Summarecon Bekasi, Grand Galaxy & Jatibening',
    secondaryText: 'Bekasi Barat / Bekasi Selatan, Kota Bekasi',
    fullAddress: 'Summarecon Bekasi, Kota Bekasi, Jawa Barat',
    lat: -6.2261,
    lng: 107.0012,
  },
  {
    id: 'local-bogor-sentul',
    mainText: 'Sentul City, Cibinong & Kota Bogor (Pajajaran / Kebun Raya)',
    secondaryText: 'Bogor, Jawa Barat',
    fullAddress: 'Sentul City / Jl. Pajajaran, Kota Bogor, Jawa Barat',
    lat: -6.5971,
    lng: 106.806,
  },
  {
    id: 'local-bandung-pasteur',
    mainText: 'Bandung Kota (Pasteur, Dago, Braga) & Lembang',
    secondaryText: 'Kota Bandung, Jawa Barat',
    fullAddress: 'Jl. Ir. H. Juanda (Dago), Kota Bandung, Jawa Barat',
    lat: -6.8915,
    lng: 107.6107,
  },
];

const LOCAL_GAZETTEER: OsmPlaceSuggestion[] = RAW_LOCAL_GAZETTEER.map((item) => ({
  ...item,
  searchKey: `${item.mainText} ${item.secondaryText} ${item.fullAddress}`.toLowerCase(),
}));

function createStudioPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'custom-osm-studio-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#141413;border:2.5px solid #F7F6F2;box-shadow:0 3px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#F7F6F2;font-size:11px;font-weight:700;">S</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function createDestinationPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'custom-osm-dest-pin',
    html: `<div style="width:30px;height:30px;border-radius:9999px;background:#9E2A2B;border:2.5px solid #F7F6F2;box-shadow:0 3px 10px rgba(158,42,43,0.45);display:flex;align-items:center;justify-content:center;color:#F7F6F2;font-size:13px;font-weight:700;">★</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

interface LeafletMapViewProps {
  originAddress: string;
  destinationMarker: { lat: number; lng: number; label: string } | null;
  polylineLatLngs: [number, number][] | null;
  onMapClickPin: (lat: number, lng: number) => void;
}

// Isolated Memoized Leaflet Map so typing in the search input NEVER re-renders the map DOM
const LeafletMapView: React.FC<LeafletMapViewProps> = React.memo(
  ({ originAddress, destinationMarker, polylineLatLngs, onMapClickPin }) => {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const destMarkerRef = useRef<L.Marker | null>(null);
    const routePolylineRef = useRef<L.Polyline | null>(null);
    const isMountedRef = useRef<boolean>(true);
    const onMapClickPinRef = useRef(onMapClickPin);

    useEffect(() => {
      onMapClickPinRef.current = onMapClickPin;
    }, [onMapClickPin]);

    useEffect(() => {
      isMountedRef.current = true;
      const container = mapContainerRef.current;
      if (!container || mapInstanceRef.current) return;

      const map = L.map(container, {
        center: [ORIGIN_COORDS.lat, ORIGIN_COORDS.lng],
        zoom: 12,
        zoomControl: true,
        attributionControl: true,
        zoomAnimation: false,
        fadeAnimation: false,
        markerZoomAnimation: false,
        preferCanvas: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      const studioMarker = L.marker([ORIGIN_COORDS.lat, ORIGIN_COORDS.lng], {
        icon: createStudioPinIcon(),
        title: `Titik Awal Maps: (studio)`,
      }).addTo(map);
      studioMarker.bindPopup(
        `<div style="font-size:11px;line-height:1.4;"><strong>Titik Awal Maps: (studio)</strong></div>`
      );

      mapInstanceRef.current = map;

      map.on('click', (e: L.LeafletMouseEvent) => {
        if (!isMountedRef.current) return;
        onMapClickPinRef.current(e.latlng.lat, e.latlng.lng);
      });

      const safeInvalidateSize = () => {
        if (!isMountedRef.current || mapInstanceRef.current !== map) return;
        try {
          const mapPane = map.getPane('mapPane');
          if (mapPane && map.getContainer()?.isConnected) {
            map.invalidateSize({ animate: false, pan: false });
          }
        } catch {
          // Ignore if map container was unmounted
        }
      };

      const invalidateTimer = window.setTimeout(safeInvalidateSize, 150);
      const invalidateTimer2 = window.setTimeout(safeInvalidateSize, 350);

      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          safeInvalidateSize();
        });
        resizeObserver.observe(container);
      }

      return () => {
        isMountedRef.current = false;
        window.clearTimeout(invalidateTimer);
        window.clearTimeout(invalidateTimer2);
        resizeObserver?.disconnect();
        try {
          map.off();
          map.remove();
        } catch {
          // Ignore cleanup errors
        }
        mapInstanceRef.current = null;
        destMarkerRef.current = null;
        routePolylineRef.current = null;
      };
    }, [originAddress]);

    // Update destination marker & polyline only when route actually changes
    useEffect(() => {
      const map = mapInstanceRef.current;
      if (!map || !map.getContainer()?.isConnected) return;

      if (destinationMarker) {
        const { lat, lng, label } = destinationMarker;
        if (destMarkerRef.current) {
          destMarkerRef.current.setLatLng([lat, lng]);
        } else {
          destMarkerRef.current = L.marker([lat, lng], {
            icon: createDestinationPinIcon(),
          }).addTo(map);
        }
        destMarkerRef.current.bindPopup(
          `<div style="font-size:11px;line-height:1.35;"><strong>Lokasi Rias Klien</strong><br/>${label}</div>`
        );
      }

      if (polylineLatLngs && polylineLatLngs.length >= 2) {
        if (routePolylineRef.current) {
          routePolylineRef.current.remove();
          routePolylineRef.current = null;
        }
        routePolylineRef.current = L.polyline(polylineLatLngs, {
          color: '#9E2A2B',
          weight: 4,
          opacity: 0.88,
        }).addTo(map);

        const bounds = L.latLngBounds(polylineLatLngs);
        if (bounds.isValid()) {
          try {
            map.fitBounds(bounds, {
              padding: [28, 28],
              maxZoom: 15,
              animate: false,
            });
          } catch {
            // Ignore
          }
        }
      }
    }, [destinationMarker, polylineLatLngs]);

    return <div ref={mapContainerRef} className="w-full h-full z-0" />;
  }
);

const GoogleMapsDistancePickerComponent: React.FC<
  GoogleMapsDistancePickerProps
> = ({
  originAddress,
  originName,
  initialDestinationAddress = '',
  onRouteCalculated,
  liveBreakdown,
}) => {
  const resolvedOrigin = '(studio)';

  const isMountedRef = useRef<boolean>(true);
  const onRouteCalculatedRef = useRef(onRouteCalculated);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onRouteCalculatedRef.current = onRouteCalculated;
  }, [onRouteCalculated]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState(initialDestinationAddress);
  const [remoteSuggestions, setRemoteSuggestions] = useState<
    OsmPlaceSuggestion[]
  >([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const [destinationMarker, setDestinationMarker] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);
  const [polylineLatLngs, setPolylineLatLngs] = useState<
    [number, number][] | null
  >(null);

  const [routeStats, setRouteStats] = useState<AccurateRouteResult | null>(
    null
  );
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    if (!showDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  // 0ms Instant Local Filtering via useMemo (no extra setState on keystrokes!)
  const localMatches = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (trimmed.length < 2) {
      return LOCAL_GAZETTEER.slice(0, 6);
    }
    const matches: OsmPlaceSuggestion[] = [];
    for (let i = 0; i < LOCAL_GAZETTEER.length; i++) {
      const item = LOCAL_GAZETTEER[i];
      if (item.searchKey && item.searchKey.includes(trimmed)) {
        matches.push(item);
        if (matches.length >= 6) break;
      }
    }
    return matches;
  }, [searchQuery]);

  // Combined suggestions (instant local + remote when available)
  const displayedSuggestions = useMemo(() => {
    if (remoteSuggestions.length === 0) return localMatches;
    const merged = [...localMatches];
    for (const rem of remoteSuggestions) {
      if (
        !merged.some(
          (m) =>
            Math.abs(m.lat - rem.lat) < 0.002 &&
            Math.abs(m.lng - rem.lng) < 0.002
        )
      ) {
        merged.push(rem);
      }
    }
    return merged.slice(0, 8);
  }, [localMatches, remoteSuggestions]);

  // Debounced, Abortable Remote Search ONLY when user pauses typing for 480ms and local matches are few
  useEffect(() => {
    if (!showDropdown) return;
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setRemoteSuggestions((prev) => (prev.length === 0 ? prev : []));
      setIsSearchingSuggestions((prev) => (prev ? false : prev));
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    const cached = clientOsmSearchCache.get(cacheKey);
    if (cached) {
      setRemoteSuggestions((prev) => (prev === cached ? prev : cached));
      setIsSearchingSuggestions((prev) => (prev ? false : prev));
      return;
    }

    // If we already have >= 3 instant local matches, skip automatic network call while typing
    if (localMatches.length >= 3) {
      setRemoteSuggestions((prev) => (prev.length === 0 ? prev : []));
      setIsSearchingSuggestions((prev) => (prev ? false : prev));
      return;
    }

    const abortController = new AbortController();
    const timer = window.setTimeout(async () => {
      if (!isMountedRef.current) return;
      setIsSearchingSuggestions(true);
      try {
        const res = await fetch(
          `/api/osm/search?q=${encodeURIComponent(trimmed)}`,
          { signal: abortController.signal }
        );
        const data = await res.json();
        if (!isMountedRef.current || abortController.signal.aborted) return;
        const remoteList: OsmPlaceSuggestion[] = Array.isArray(data?.results)
          ? data.results
          : [];
        clientOsmSearchCache.set(cacheKey, remoteList);
        setRemoteSuggestions(remoteList);
      } catch {
        // Ignore aborted or offline requests
      } finally {
        if (isMountedRef.current && !abortController.signal.aborted) {
          setIsSearchingSuggestions(false);
        }
      }
    }, 480);

    return () => {
      window.clearTimeout(timer);
      abortController.abort();
    };
  }, [searchQuery, showDropdown, localMatches.length]);

  // Calculate OSRM driving route from Cinere Park View to selected coordinates
  const calculateOsmDrivingRoute = useCallback(
    async (params: {
      lat: number;
      lng: number;
      displayName: string;
      formattedAddress: string;
    }) => {
      const { lat, lng, displayName, formattedAddress } = params;
      if (!isMountedRef.current) return;
      setIsCalculatingRoute(true);
      setRouteError(null);

      setDestinationMarker({
        lat,
        lng,
        label: formattedAddress,
      });

      try {
        const res = await fetch(
          `/api/osm/route?originLat=${ORIGIN_COORDS.lat}&originLng=${ORIGIN_COORDS.lng}&destLat=${lat}&destLng=${lng}`
        );
        const data = await res.json();

        if (!isMountedRef.current) return;

        const oneWayDistanceKm = Math.max(
          0.5,
          Number(data?.oneWayDistanceKm || 5)
        );
        const roundTripDistanceKm = Number((oneWayDistanceKm * 2).toFixed(1));
        const durationMinutes = Math.max(5, Number(data?.durationMinutes || 15));
        const roundTripDurationMinutes = durationMinutes * 2;
        const routeSummaryText = String(
          data?.routeSummary || 'Rute OpenStreetMap'
        );
        const stepTexts: string[] = Array.isArray(data?.stepTexts)
          ? data.stepTexts
          : [];
        const rawPolyline: [number, number][] = Array.isArray(
          data?.polylineLatLngs
        )
          ? data.polylineLatLngs
          : [
              [ORIGIN_COORDS.lat, ORIGIN_COORDS.lng],
              [lat, lng],
            ];

        setPolylineLatLngs(rawPolyline);

        // Automatically detect if the driving route passes any toll road
        const tollDetection = detectPassedTollSegments({
          routeSummary: routeSummaryText,
          stepTexts,
          destinationAddress: `${displayName} ${formattedAddress}`,
          destinationLatLng: { lat, lng },
          oneWayDistanceKm,
          useToll: true,
        });

        const detectedTollRoad = tollDetection.segments.length > 0;

        const result: AccurateRouteResult = {
          destinationName: displayName,
          destinationFormattedAddress: formattedAddress,
          oneWayDistanceKm,
          roundTripDistanceKm,
          durationMinutes,
          roundTripDurationMinutes,
          routeSummary: detectedTollRoad
            ? tollDetection.combinedRouteName
            : 'Tidak Lewat Tol',
          detectedTollRoad,
          passedTollSegments: tollDetection.segments,
          totalOneWayTollFare: detectedTollRoad
            ? tollDetection.oneWayTollFare
            : 0,
          totalRoundTripTollFare: detectedTollRoad
            ? tollDetection.roundTripTollFare
            : 0,
        };

        if (!isMountedRef.current) return;
        setRouteStats(result);
        onRouteCalculatedRef.current(result);
        setIsCalculatingRoute(false);
      } catch {
        if (!isMountedRef.current) return;
        setIsCalculatingRoute(false);
        setRouteError(
          'Gagal menghitung rute otomatis. Silakan klik ulang titik lokasi pada peta.'
        );
      }
    },
    []
  );

  const handleMapClickPin = useCallback(
    async (clickedLat: number, clickedLng: number) => {
      if (!isMountedRef.current) return;
      setShowDropdown(false);
      setIsCalculatingRoute(true);

      let resolvedName = 'Titik Lokasi Pilihan di Peta';
      let resolvedFullAddr = `Titik Lokasi (${clickedLat.toFixed(
        5
      )}, ${clickedLng.toFixed(5)})`;

      try {
        const revRes = await fetch(
          `/api/osm/reverse?lat=${clickedLat}&lng=${clickedLng}`
        );
        const revData = await revRes.json();
        if (revData?.ok && revData?.fullAddress) {
          resolvedName = revData.mainText || resolvedName;
          resolvedFullAddr = revData.fullAddress;
        }
      } catch {
        // Fallback coordinates label
      }

      if (!isMountedRef.current) return;
      setSearchQuery(resolvedFullAddr);
      await calculateOsmDrivingRoute({
        lat: clickedLat,
        lng: clickedLng,
        displayName: resolvedName,
        formattedAddress: resolvedFullAddr,
      });
    },
    [calculateOsmDrivingRoute]
  );

  const handleSelectSuggestion = async (item: OsmPlaceSuggestion) => {
    setShowDropdown(false);
    setSearchQuery(item.fullAddress);
    await calculateOsmDrivingRoute({
      lat: item.lat,
      lng: item.lng,
      displayName: item.mainText,
      formattedAddress: item.fullAddress,
    });
  };

  const handleDirectSearch = async () => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setShowDropdown(false);

    if (displayedSuggestions.length > 0) {
      await handleSelectSuggestion(displayedSuggestions[0]);
      return;
    }

    setIsCalculatingRoute(true);
    try {
      const res = await fetch(
        `/api/osm/search?q=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      const first: OsmPlaceSuggestion | undefined = data?.results?.[0];
      if (first) {
        await handleSelectSuggestion(first);
      } else {
        setIsCalculatingRoute(false);
        setRouteError(
          'Lokasi tidak ditemukan. Silakan pilih dari daftar saran atau klik langsung titik di peta.'
        );
      }
    } catch {
      setIsCalculatingRoute(false);
      setRouteError(
        'Gagal mencari alamat. Silakan klik langsung titik lokasi pada peta.'
      );
    }
  };

  const handleUseCurrentGpsLocation = () => {
    if (!navigator.geolocation) {
      setRouteError('Browser Anda tidak mendukung fitur GPS lokasi saat ini.');
      return;
    }
    setIsCalculatingRoute(true);
    setRouteError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let resolvedName = 'Lokasi GPS Saya Saat Ini';
        let resolvedFullAddr = `Titik GPS (${lat.toFixed(5)}, ${lng.toFixed(
          5
        )})`;
        try {
          const revRes = await fetch(`/api/osm/reverse?lat=${lat}&lng=${lng}`);
          const revData = await revRes.json();
          if (revData?.ok && revData?.fullAddress) {
            resolvedName = revData.mainText || resolvedName;
            resolvedFullAddr = revData.fullAddress;
          }
        } catch {
          // ignore
        }
        if (!isMountedRef.current) return;
        setSearchQuery(resolvedFullAddr);
        await calculateOsmDrivingRoute({
          lat,
          lng,
          displayName: resolvedName,
          formattedAddress: resolvedFullAddr,
        });
      },
      () => {
        if (!isMountedRef.current) return;
        setIsCalculatingRoute(false);
        setRouteError(
          'Izin akses GPS ditolak atau tidak tersedia. Silakan ketik alamat atau klik titik di peta.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div
      ref={wrapperRef}
      className="rounded-xl bg-[#F7F6F2] border border-[#141413]/15 overflow-hidden space-y-3 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
          <Navigation className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
          <span>Tentukan Lokasi Rias (OpenStreetMap)</span>
        </div>
        <button
          type="button"
          onClick={handleUseCurrentGpsLocation}
          className="text-[11px] font-medium text-[#9E2A2B] hover:underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer"
        >
          <LocateFixed className="w-3 h-3" />
          <span>Lokasi Saya (GPS)</span>
        </button>
      </div>

      {/* Pencarian Alamat Cepat (0ms Local Gazetteer + Debounced OpenStreetMap) */}
      <div className="relative">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#5C5A55] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!showDropdown) setShowDropdown(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleDirectSearch();
                } else if (e.key === 'Escape') {
                  setShowDropdown(false);
                }
              }}
              placeholder="Ketik daerah, gedung, hotel, atau perumahan..."
              className="w-full pl-8 pr-8 py-2 text-xs bg-white border border-[#141413]/20 rounded-lg text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRemoteSuggestions([]);
                  setShowDropdown(true);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleDirectSearch()}
            disabled={isCalculatingRoute}
            className="px-3 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
          >
            {isCalculatingRoute ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-[#9E2A2B]" />
            )}
            <span>Cari Lokasi</span>
          </button>
        </div>

        {/* Autocomplete Dropdown */}
        {showDropdown &&
          (displayedSuggestions.length > 0 || isSearchingSuggestions) && (
            <div className="absolute z-[1000] left-0 right-0 mt-1 bg-white border border-[#141413]/20 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-[#141413]/10">
              {displayedSuggestions.map((sug) => (
                <button
                  key={sug.id}
                  type="button"
                  onClick={() => void handleSelectSuggestion(sug)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#EFECE6]/70 transition-colors flex items-start gap-2.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#9E2A2B] mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#141413] truncate">
                      {sug.mainText}
                    </p>
                    {sug.secondaryText && (
                      <p className="text-[11px] text-[#5C5A55] truncate">
                        {sug.secondaryText}
                      </p>
                    )}
                  </div>
                </button>
              ))}
              {isSearchingSuggestions && (
                <div className="p-2.5 text-[11px] text-[#5C5A55] flex items-center gap-2 bg-[#F7F6F2]/60">
                  <Loader2 className="w-3 h-3 animate-spin text-[#9E2A2B]" />
                  <span>Mencari alamat lengkap di OpenStreetMap...</span>
                </div>
              )}
            </div>
          )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-[#5C5A55]">
        <span>
          Titik Awal Maps:{' '}
          <strong className="text-[#141413]">(studio)</strong>
        </span>
      </div>

      {/* Isolated Memoized OpenStreetMap + Leaflet Container */}
      <div className="relative w-full h-[230px] rounded-xl overflow-hidden border border-[#141413]/15 bg-[#EFECE6]">
        <LeafletMapView
          originAddress={resolvedOrigin}
          destinationMarker={destinationMarker}
          polylineLatLngs={polylineLatLngs}
          onMapClickPin={handleMapClickPin}
        />

        {isCalculatingRoute && (
          <div className="absolute inset-x-3 top-3 z-[500] bg-[#141413]/90 text-[#F7F6F2] px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-2 shadow">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9E2A2B]" />
            <span>Menentukan lokasi & menghitung biaya transport...</span>
          </div>
        )}
      </div>

      {routeError && (
        <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-[11px] text-[#9E2A2B] flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{routeError}</span>
        </div>
      )}

      {/* Lokasi Terpilih & Total Biaya Transport */}
      {(routeStats || liveBreakdown) && (
        <div className="p-3 rounded-lg bg-[#EFECE6] border border-[#141413]/15 space-y-2 text-xs">
          {routeStats && (
            <div className="pb-2 border-b border-[#141413]/10 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Lokasi Rias Terpilih</span>
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#141413] tabular-nums">
                  {routeStats.oneWayDistanceKm} km (PP{' '}
                  {routeStats.roundTripDistanceKm} km)
                </span>
              </div>
              <p className="text-[11px] text-[#141413] font-medium">
                {routeStats.destinationFormattedAddress}
              </p>
            </div>
          )}

          {liveBreakdown && (
            <div className="flex items-center justify-between font-semibold text-xs text-[#9E2A2B]">
              <span>Total Biaya Transport:</span>
              <span className="font-mono tabular-nums">
                {formatIDR(liveBreakdown.totalTransportFee)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const GoogleMapsDistancePicker = React.memo(
  GoogleMapsDistancePickerComponent
);
