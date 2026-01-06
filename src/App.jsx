import React, { useState, useEffect, useRef } from 'react';
import { Plane, PlaneTakeoff, PlaneLanding, Clock, RefreshCw, MapPin, AlertCircle, Search, ChevronDown, ChevronUp, Moon, Sun, Navigation, Compass, Gauge, Mountain, Globe, Flag, Languages } from 'lucide-react';

const AIRPORT_CODE = 'UBN';
const UBN_COORDS = { lat: 47.6431, lng: 106.8194 };

// Translations
const translations = {
  mn: {
    title: 'Монголын Нислэгийн Хянагч',
    airport: 'Чингис Хаан Олон Улсын Нисэх Буудал',
    airportCode: 'УБН',
    totalFlights: 'Нийт Нислэг',
    departures: 'Хөөрөлт',
    arrivals: 'Буулт',
    inFlight: 'Агаарт',
    liveMap: 'Шууд Газрын Зураг',
    flightsInAir: 'нислэг агаарт байна',
    search: 'Нислэгийн дугаар, агаарын тээврийн компани эсвэл хотоор хайх...',
    allFlights: 'Бүх Нислэг',
    refresh: 'Шинэчлэх',
    updated: 'Шинэчлэгдсэн',
    scheduled: 'товлосон',
    active: 'идэвхтэй',
    landed: 'газардсан',
    cancelled: 'цуцлагдсан',
    delayed: 'хоцорсон',
    diverted: 'чиглэл өөрчлөгдсөн',
    live: 'Шууд',
    departure: 'Хөөрөлт',
    arrival: 'Буулт',
    terminal: 'Терминал',
    gate: 'Гарц',
    scheduledDeparture: 'Товлосон Хөөрөлт',
    scheduledArrival: 'Товлосон Буулт',
    livePosition: 'Шууд Байршил',
    currentlyOver: 'Одоогоор',
    country: 'Улс',
    latitude: 'Өргөрөг',
    longitude: 'Уртраг',
    altitude: 'Өндөр',
    speed: 'Хурд',
    heading: 'Чиглэл',
    noFlights: 'Таны хайлтад тохирох нислэг олдсонгүй',
    footer: 'AviationStack API-аас өгөгдөл авсан • 2 цаг тутамд шинэчлэгдэнэ',
    builtFor: 'Монголын Нислэгийн Хянагчийн төлөө бүтээсэн',
    demoMode: 'Демо горим',
    demoText: 'Жишээ өгөгдөл харуулж байна. Бодит цагийн өгөгдөл авахын тулд AviationStack API түлхүүр оруулна уу.',
    apiPlaceholder: 'API түлхүүр оруулах (aviationstack.com-оос үнэгүй авах)',
    hide: 'Нуух',
    legend: {
      departures: 'Хөөрөлт',
      arrivals: 'Буулт',
      airport: 'УБН Нисэх Буудал'
    }
  },
  en: {
    title: 'Mongolia Flight Tracker',
    airport: 'Chinggis Khaan International Airport',
    airportCode: 'UBN',
    totalFlights: 'Total Flights',
    departures: 'Departures',
    arrivals: 'Arrivals',
    inFlight: 'In Flight',
    liveMap: 'Live Flight Map',
    flightsInAir: 'flights currently in the air',
    search: 'Search by flight number, airline, or city...',
    allFlights: 'All Flights',
    refresh: 'Refresh',
    updated: 'Updated',
    scheduled: 'scheduled',
    active: 'active',
    landed: 'landed',
    cancelled: 'cancelled',
    delayed: 'delayed',
    diverted: 'diverted',
    live: 'Live',
    departure: 'Departure',
    arrival: 'Arrival',
    terminal: 'Terminal',
    gate: 'Gate',
    scheduledDeparture: 'Scheduled Departure',
    scheduledArrival: 'Scheduled Arrival',
    livePosition: 'Live Position',
    currentlyOver: 'Currently over',
    country: 'Country',
    latitude: 'Latitude',
    longitude: 'Longitude',
    altitude: 'Altitude',
    speed: 'Speed',
    heading: 'Heading',
    noFlights: 'No flights found matching your criteria',
    footer: 'Data provided by AviationStack API • Auto-refreshes every 2 hours',
    builtFor: 'Built for Mongolia Flight Tracking',
    demoMode: 'Demo Mode',
    demoText: 'Showing sample flight data. For real-time data, enter your free AviationStack API key.',
    apiPlaceholder: 'Enter API key (get free at aviationstack.com)',
    hide: 'Hide',
    legend: {
      departures: 'Departures',
      arrivals: 'Arrivals',
      airport: 'UBN Airport'
    }
  }
};

export default function MongoliaFlightTracker() {
  const [lang, setLang] = useState('mn');
  const [activeTab, setActiveTab] = useState('all');
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [apiKey, setApiKey] = useState('5a4c99882bd6be5e5fd848baf3b4cacf');
  const [showApiInput, setShowApiInput] = useState(false);
  const [expandedFlight, setExpandedFlight] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [locationCache, setLocationCache] = useState({});
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  const t = translations[lang];

  // Handle scroll for header effect
  useEffect(() => {
    const handleScroll = () => {
      setHeaderScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Demo data with coordinates
  const demoFlights = [
    {
      flight: { iata: 'OM401', number: '401' },
      airline: { name: 'MIAT Mongolian Airlines', nameMn: 'МИАТ Монголын Агаарын Тээвэр' },
      departure: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T08:30:00+08:00', terminal: '1', gate: 'A2' },
      arrival: { airport: 'Incheon Intl', airportMn: 'Инчеон ОУНБ', iata: 'ICN', scheduled: '2026-01-07T13:45:00+09:00', terminal: '1' },
      flight_status: 'active',
      type: 'departure',
      live: { latitude: 43.2532, longitude: 117.4521, altitude: 10668, direction: 125, speed_horizontal: 845, updated: Date.now() }
    },
    {
      flight: { iata: 'CA902', number: '902' },
      airline: { name: 'Air China', nameMn: 'Эйр Чайна' },
      departure: { airport: 'Beijing Capital', airportMn: 'Бээжин Нийслэл', iata: 'PEK', scheduled: '2026-01-07T06:00:00+08:00', terminal: '3' },
      arrival: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T09:15:00+08:00', terminal: '1', gate: 'B1' },
      flight_status: 'active',
      type: 'arrival',
      live: { latitude: 44.8923, longitude: 111.2341, altitude: 9144, direction: 320, speed_horizontal: 780, updated: Date.now() }
    },
    {
      flight: { iata: 'KE868', number: '868' },
      airline: { name: 'Korean Air', nameMn: 'Солонгос Агаарын Тээвэр' },
      departure: { airport: 'Incheon Intl', airportMn: 'Инчеон ОУНБ', iata: 'ICN', scheduled: '2026-01-07T07:00:00+09:00', terminal: '2' },
      arrival: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T10:30:00+08:00', terminal: '1', gate: 'A5' },
      flight_status: 'active',
      type: 'arrival',
      live: { latitude: 42.1234, longitude: 120.5678, altitude: 11278, direction: 295, speed_horizontal: 890, updated: Date.now() }
    },
    {
      flight: { iata: 'OM501', number: '501' },
      airline: { name: 'MIAT Mongolian Airlines', nameMn: 'МИАТ Монголын Агаарын Тээвэр' },
      departure: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T11:00:00+08:00', terminal: '1', gate: 'A3' },
      arrival: { airport: 'Tokyo Narita', airportMn: 'Токио Нарита', iata: 'NRT', scheduled: '2026-01-07T17:30:00+09:00', terminal: '1' },
      flight_status: 'scheduled',
      type: 'departure'
    },
    {
      flight: { iata: 'HU7979', number: '7979' },
      airline: { name: 'Hainan Airlines', nameMn: 'Хайнан Агаарын Тээвэр' },
      departure: { airport: 'Beijing Capital', airportMn: 'Бээжин Нийслэл', iata: 'PEK', scheduled: '2026-01-07T09:30:00+08:00', terminal: '1' },
      arrival: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T12:45:00+08:00', terminal: '1', gate: 'B3' },
      flight_status: 'scheduled',
      type: 'arrival'
    },
    {
      flight: { iata: 'OM701', number: '701' },
      airline: { name: 'MIAT Mongolian Airlines', nameMn: 'МИАТ Монголын Агаарын Тээвэр' },
      departure: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T14:00:00+08:00', terminal: '1', gate: 'A1' },
      arrival: { airport: 'Hong Kong Intl', airportMn: 'Хонг Конг ОУНБ', iata: 'HKG', scheduled: '2026-01-07T19:30:00+08:00', terminal: '1' },
      flight_status: 'scheduled',
      type: 'departure'
    },
    {
      flight: { iata: 'TK328', number: '328' },
      airline: { name: 'Turkish Airlines', nameMn: 'Турк Агаарын Тээвэр' },
      departure: { airport: 'Istanbul', airportMn: 'Истанбул', iata: 'IST', scheduled: '2026-01-07T02:00:00+03:00', terminal: 'I' },
      arrival: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T15:30:00+08:00', terminal: '1', gate: 'C2' },
      flight_status: 'active',
      type: 'arrival',
      live: { latitude: 55.4521, longitude: 72.1234, altitude: 11887, direction: 78, speed_horizontal: 920, updated: Date.now() }
    },
    {
      flight: { iata: 'OM203', number: '203' },
      airline: { name: 'MIAT Mongolian Airlines', nameMn: 'МИАТ Монголын Агаарын Тээвэр' },
      departure: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T16:30:00+08:00', terminal: '1', gate: 'A4' },
      arrival: { airport: 'Frankfurt', airportMn: 'Франкфурт', iata: 'FRA', scheduled: '2026-01-07T19:00:00+01:00', terminal: '1' },
      flight_status: 'scheduled',
      type: 'departure'
    },
    {
      flight: { iata: 'S7516', number: '516' },
      airline: { name: 'S7 Airlines', nameMn: 'S7 Агаарын Тээвэр' },
      departure: { airport: 'Irkutsk', airportMn: 'Эрхүү', iata: 'IKT', scheduled: '2026-01-07T12:00:00+08:00', terminal: '1' },
      arrival: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T14:15:00+08:00', terminal: '1', gate: 'B2' },
      flight_status: 'landed',
      type: 'arrival'
    },
    {
      flight: { iata: 'AE981', number: '981' },
      airline: { name: 'Aero Mongolia', nameMn: 'Аэро Монголиа' },
      departure: { airport: 'Chinggis Khaan Intl', airportMn: 'Чингис Хаан ОУНБ', iata: 'UBN', scheduled: '2026-01-07T07:00:00+08:00', terminal: '1', gate: 'D1' },
      arrival: { airport: 'Dalanzadgad', airportMn: 'Даланзадгад', iata: 'DLZ', scheduled: '2026-01-07T08:30:00+08:00' },
      flight_status: 'landed',
      type: 'departure'
    }
  ];

  // Reverse geocode to get country info
  const getLocationInfo = async (lat, lng) => {
    const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
    if (locationCache[cacheKey]) {
      return locationCache[cacheKey];
    }

    try {
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=${lang}`
      );
      const data = await response.json();
      const locationInfo = {
        country: data.countryName || 'Unknown',
        countryCode: data.countryCode || '',
        city: data.city || data.locality || data.principalSubdivision || '',
        region: data.principalSubdivision || ''
      };
      setLocationCache(prev => ({ ...prev, [cacheKey]: locationInfo }));
      return locationInfo;
    } catch (err) {
      return { country: 'Unknown', countryCode: '', city: '', region: '' };
    }
  };

  useEffect(() => {
    const activeFlights = flights.filter(f => f.live);
    activeFlights.forEach(flight => {
      if (flight.live) {
        getLocationInfo(flight.live.latitude, flight.live.longitude);
      }
    });
  }, [flights, lang]);

  const fetchFlights = async () => {
    if (!apiKey) {
      setFlights(demoFlights);
      setLastUpdated(new Date());
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const depResponse = await fetch(
        `https://api.aviationstack.com/v1/flights?access_key=${apiKey}&dep_iata=${AIRPORT_CODE}`
      );
      const depData = await depResponse.json();

      const arrResponse = await fetch(
        `https://api.aviationstack.com/v1/flights?access_key=${apiKey}&arr_iata=${AIRPORT_CODE}`
      );
      const arrData = await arrResponse.json();

      if (depData.error || arrData.error) {
        throw new Error(depData.error?.message || arrData.error?.message || 'API Error');
      }

      const departures = (depData.data || []).map(f => ({ ...f, type: 'departure' }));
      const arrivals = (arrData.data || []).map(f => ({ ...f, type: 'arrival' }));

      setFlights([...departures, ...arrivals].sort((a, b) => {
        const timeA = new Date(a.departure?.scheduled || a.arrival?.scheduled);
        const timeB = new Date(b.departure?.scheduled || b.arrival?.scheduled);
        return timeA - timeB;
      }));

      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
      setFlights(demoFlights);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
    const interval = setInterval(fetchFlights, 7200000);
    return () => clearInterval(interval);
  }, [apiKey]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!showMap || !mapRef.current) return;

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const loadLeaflet = () => {
      return new Promise((resolve) => {
        if (window.L) {
          resolve(window.L);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => resolve(window.L);
        document.head.appendChild(script);
      });
    };

    loadLeaflet().then((L) => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }

      const map = L.map(mapRef.current, {
        center: [UBN_COORDS.lat, UBN_COORDS.lng],
        zoom: 4,
        zoomControl: true
      });

      const tileUrl = darkMode
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      L.tileLayer(tileUrl, {
        attribution: darkMode 
          ? '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
          : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18
      }).addTo(map);

      const airportIcon = L.divIcon({
        className: 'custom-airport-icon',
        html: `<div style="
          width: 30px; 
          height: 30px; 
          background: #ef4444; 
          border: 3px solid white; 
          border-radius: 50%; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          box-shadow: 0 2px 10px rgba(0,0,0,0.3);
          animation: pulse 2s infinite;
        ">
          <span style="color: white; font-weight: bold; font-size: 10px;">UBN</span>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      L.marker([UBN_COORDS.lat, UBN_COORDS.lng], { icon: airportIcon })
        .addTo(map)
        .bindPopup(`<b>${t.airport}</b><br>Улаанбаатар, Монгол`);

      mapInstanceRef.current = map;

      if (!document.getElementById('map-styles')) {
        const style = document.createElement('style');
        style.id = 'map-styles';
        style.textContent = `
          @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
            70% { box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
            100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
          }
          .leaflet-container { font-family: inherit; }
        `;
        document.head.appendChild(style);
      }
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [showMap, darkMode, lang]);

  // Update flight markers on map
  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;

    const L = window.L;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const activeFlights = flights.filter(f => f.live && f.flight_status === 'active');

    activeFlights.forEach(flight => {
      const { latitude, longitude, direction } = flight.live;
      const isDeparture = flight.type === 'departure';
      const color = isDeparture ? '#22c55e' : '#a855f7';

      const planeIcon = L.divIcon({
        className: 'custom-plane-icon',
        html: `<div style="
          transform: rotate(${direction - 90}deg);
          font-size: 24px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
        ">✈️</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = L.marker([latitude, longitude], { icon: planeIcon })
        .addTo(mapInstanceRef.current);

      const cacheKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
      const locInfo = locationCache[cacheKey] || { country: lang === 'mn' ? 'Ачааллаж байна...' : 'Loading...', city: '' };
      const airlineName = lang === 'mn' ? (flight.airline?.nameMn || flight.airline?.name) : flight.airline?.name;

      marker.bindPopup(`
        <div style="min-width: 200px;">
          <div style="font-weight: bold; font-size: 16px; color: ${color}; margin-bottom: 8px;">
            ${flight.flight?.iata} - ${airlineName}
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
            ${flight.departure?.iata} → ${flight.arrival?.iata}
          </div>
          <hr style="margin: 8px 0; border-color: #eee;">
          <div style="font-size: 12px;">
            <div><b>📍 ${lang === 'mn' ? 'Байршил' : 'Location'}:</b> ${locInfo.city ? locInfo.city + ', ' : ''}${locInfo.country}</div>
            <div><b>🌍 ${t.latitude}/${t.longitude}:</b> ${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°</div>
            <div><b>⬆️ ${t.altitude}:</b> ${flight.live.altitude.toLocaleString()}м</div>
            <div><b>💨 ${t.speed}:</b> ${flight.live.speed_horizontal} км/ц</div>
            <div><b>🧭 ${t.heading}:</b> ${direction}°</div>
          </div>
        </div>
      `);

      const pathCoords = isDeparture 
        ? [[UBN_COORDS.lat, UBN_COORDS.lng], [latitude, longitude]]
        : [[latitude, longitude], [UBN_COORDS.lat, UBN_COORDS.lng]];

      const polyline = L.polyline(pathCoords, {
        color: color,
        weight: 2,
        opacity: 0.6,
        dashArray: '10, 10'
      }).addTo(mapInstanceRef.current);

      markersRef.current.push(marker, polyline);
    });
  }, [flights, locationCache, showMap, lang]);

  const getStatusText = (status) => t[status] || status;

  const getStatusColor = (status) => {
    const colors = {
      scheduled: darkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-800',
      active: darkMode ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-800',
      landed: darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-800',
      cancelled: darkMode ? 'bg-red-900 text-red-300' : 'bg-red-100 text-red-800',
      delayed: darkMode ? 'bg-yellow-900 text-yellow-300' : 'bg-yellow-100 text-yellow-800',
      diverted: darkMode ? 'bg-orange-900 text-orange-300' : 'bg-orange-100 text-orange-800'
    };
    return colors[status] || (darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-800');
  };

  const getStatusIcon = (status) => {
    if (status === 'active') return '🛫';
    if (status === 'landed') return '✅';
    if (status === 'cancelled') return '❌';
    if (status === 'delayed') return '⏳';
    return '📅';
  };

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(lang === 'mn' ? 'mn-MN' : 'en-US', { month: 'short', day: 'numeric' });
  };

  const getCountryFlag = (countryCode) => {
    if (!countryCode) return '🌍';
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  const getAirportName = (flight, type) => {
    const airport = type === 'departure' ? flight.departure : flight.arrival;
    return lang === 'mn' ? (airport?.airportMn || airport?.airport) : airport?.airport;
  };

  const getAirlineName = (flight) => {
    return lang === 'mn' ? (flight.airline?.nameMn || flight.airline?.name) : flight.airline?.name;
  };

  const filteredFlights = flights.filter(flight => {
    const matchesTab = activeTab === 'all' || 
      (activeTab === 'departures' && flight.type === 'departure') ||
      (activeTab === 'arrivals' && flight.type === 'arrival');
    
    const matchesSearch = searchTerm === '' || 
      flight.flight?.iata?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.airline?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.airline?.nameMn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.departure?.airport?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.departure?.airportMn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.arrival?.airport?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.arrival?.airportMn?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const activeFlights = flights.filter(f => f.live && f.flight_status === 'active');

  const stats = {
    total: flights.length,
    departures: flights.filter(f => f.type === 'departure').length,
    arrivals: flights.filter(f => f.type === 'arrival').length,
    active: activeFlights.length
  };

  const theme = {
    bg: darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-sky-50 to-indigo-100',
    card: darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white',
    text: darkMode ? 'text-gray-100' : 'text-gray-900',
    textMuted: darkMode ? 'text-gray-400' : 'text-gray-500',
    border: darkMode ? 'border-gray-700' : 'border-gray-200',
    input: darkMode ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' : 'bg-white border-gray-200 text-gray-900',
    hover: darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
  };

  return (
    <div className={`min-h-screen ${theme.bg} transition-colors duration-300`}>
      {/* Apple-style Header */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          headerScrolled 
            ? darkMode 
              ? 'bg-gray-900/80 backdrop-blur-xl shadow-lg' 
              : 'bg-white/80 backdrop-blur-xl shadow-lg'
            : darkMode
              ? 'bg-gray-900'
              : 'bg-white'
        }`}
      >
        <div className="max-w-7xl mx-auto">
          {/* Top bar */}
          <div className={`flex items-center justify-between px-6 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${darkMode ? 'bg-sky-500/20' : 'bg-sky-500'}`}>
                <Plane className={`w-5 h-5 ${darkMode ? 'text-sky-400' : 'text-white'}`} />
              </div>
              <div>
                <h1 className={`text-lg font-semibold tracking-tight ${theme.text}`}>
                  {t.title}
                </h1>
              </div>
            </div>

            {/* Center nav - Airport info */}
            <div className="hidden md:flex items-center gap-2">
              <MapPin className={`w-4 h-4 ${theme.textMuted}`} />
              <span className={`text-sm ${theme.textMuted}`}>{t.airport}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {t.airportCode}
              </span>
            </div>

            {/* Right side controls */}
            <div className="flex items-center gap-2">
              {/* Language Toggle */}
              <button
                onClick={() => setLang(lang === 'mn' ? 'en' : 'mn')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  darkMode 
                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                <Languages className="w-4 h-4" />
                <span>{lang === 'mn' ? 'EN' : 'MN'}</span>
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-full transition-all ${
                  darkMode 
                    ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
                title={darkMode ? 'Light mode' : 'Dark mode'}
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Refresh Button */}
              <button
                onClick={fetchFlights}
                disabled={loading}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  darkMode
                    ? 'bg-sky-500 hover:bg-sky-400 text-white'
                    : 'bg-sky-500 hover:bg-sky-600 text-white'
                } disabled:opacity-50`}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{t.refresh}</span>
              </button>
            </div>
          </div>

          {/* Updated time bar */}
          {lastUpdated && (
            <div className={`px-6 py-1.5 text-xs ${theme.textMuted} flex items-center justify-end gap-1`}>
              <Clock className="w-3 h-3" />
              {t.updated}: {lastUpdated.toLocaleTimeString(lang === 'mn' ? 'mn-MN' : 'en-US')}
            </div>
          )}
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div className="h-24"></div>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* API Key Input */}
        {showApiInput && (
          <div className={`mb-6 ${theme.card} rounded-2xl p-4 shadow-md border ${darkMode ? 'border-sky-800' : 'border-sky-200'}`}>
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-sky-500 mt-0.5" />
              <div className="flex-1">
                <p className={`text-sm ${theme.text} mb-2`}>
                  <strong>{t.demoMode}:</strong> {t.demoText}
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={t.apiPlaceholder}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className={`flex-1 px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 ${theme.input}`}
                  />
                  <button
                    onClick={() => setShowApiInput(false)}
                    className={`px-3 py-2 ${theme.textMuted} hover:opacity-70`}
                  >
                    {t.hide}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className={`${theme.card} rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow`}>
            <p className={`text-sm ${theme.textMuted} mb-1`}>{t.totalFlights}</p>
            <p className={`text-3xl font-bold ${theme.text}`}>{stats.total}</p>
            <div className="mt-2 h-1 w-full bg-sky-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-sky-500 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
          <div className={`${theme.card} rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow`}>
            <p className={`text-sm ${theme.textMuted} mb-1`}>{t.departures}</p>
            <p className={`text-3xl font-bold ${theme.text}`}>{stats.departures}</p>
            <div className="mt-2 h-1 w-full bg-green-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${(stats.departures / stats.total) * 100}%` }}></div>
            </div>
          </div>
          <div className={`${theme.card} rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow`}>
            <p className={`text-sm ${theme.textMuted} mb-1`}>{t.arrivals}</p>
            <p className={`text-3xl font-bold ${theme.text}`}>{stats.arrivals}</p>
            <div className="mt-2 h-1 w-full bg-purple-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${(stats.arrivals / stats.total) * 100}%` }}></div>
            </div>
          </div>
          <div className={`${theme.card} rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow`}>
            <p className={`text-sm ${theme.textMuted} mb-1`}>{t.inFlight}</p>
            <p className={`text-3xl font-bold ${theme.text}`}>{stats.active}</p>
            <div className="mt-2 h-1 w-full bg-orange-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500 rounded-full" style={{ width: `${(stats.active / stats.total) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {/* Live Map */}
        <div className={`mb-6 ${theme.card} rounded-2xl shadow-md overflow-hidden`}>
          <div 
            className={`flex items-center justify-between p-4 cursor-pointer ${theme.hover} border-b ${theme.border}`}
            onClick={() => setShowMap(!showMap)}
          >
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-green-400 to-green-600 p-2.5 rounded-xl">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className={`font-semibold ${theme.text}`}>{t.liveMap}</h2>
                <p className={`text-sm ${theme.textMuted}`}>{activeFlights.length} {t.flightsInAir}</p>
              </div>
            </div>
            <ChevronDown className={`${theme.textMuted} transition-transform ${showMap ? 'rotate-180' : ''}`} />
          </div>

          {showMap && (
            <div className="p-4">
              <div 
                ref={mapRef} 
                className="rounded-xl overflow-hidden"
                style={{ height: '450px', width: '100%' }}
              />
              <div className={`mt-3 flex flex-wrap items-center justify-center gap-6 text-sm ${theme.textMuted}`}>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>{t.legend.departures}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span>{t.legend.arrivals}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>{t.legend.airport}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search and Filters */}
        <div className={`${theme.card} rounded-2xl p-4 shadow-md mb-6`}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
              <input
                type="text"
                placeholder={t.search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 ${theme.input}`}
              />
            </div>
            <div className={`flex rounded-xl overflow-hidden border ${theme.border}`}>
              {[
                { id: 'all', label: t.allFlights, icon: Plane },
                { id: 'departures', label: t.departures, icon: PlaneTakeoff },
                { id: 'arrivals', label: t.arrivals, icon: PlaneLanding }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-sky-500 text-white'
                      : `${theme.card} ${theme.text} ${theme.hover}`
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className={`mb-6 ${darkMode ? 'bg-red-900/50 border-red-800' : 'bg-red-50 border-red-200'} border rounded-2xl p-4 flex items-center gap-3`}>
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className={darkMode ? 'text-red-300' : 'text-red-700'}>{error}</p>
          </div>
        )}

        {/* Flight List */}
        <div className="space-y-3">
          {filteredFlights.length === 0 ? (
            <div className={`${theme.card} rounded-2xl p-12 text-center shadow-md`}>
              <Plane className={`w-12 h-12 ${theme.textMuted} mx-auto mb-4`} />
              <p className={theme.textMuted}>{t.noFlights}</p>
            </div>
          ) : (
            filteredFlights.map((flight, index) => {
              const cacheKey = flight.live 
                ? `${flight.live.latitude.toFixed(2)},${flight.live.longitude.toFixed(2)}`
                : null;
              const locInfo = cacheKey ? locationCache[cacheKey] : null;

              return (
                <div
                  key={`${flight.flight?.iata}-${index}`}
                  className={`${theme.card} rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-all`}
                >
                  <div 
                    className={`p-4 cursor-pointer ${theme.hover}`}
                    onClick={() => setExpandedFlight(expandedFlight === index ? null : index)}
                  >
                    <div className="flex items-center justify-between">
                      {/* Flight Info */}
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${
                          flight.type === 'departure' 
                            ? 'bg-gradient-to-br from-green-400 to-green-600' 
                            : 'bg-gradient-to-br from-purple-400 to-purple-600'
                        }`}>
                          {flight.type === 'departure' ? (
                            <PlaneTakeoff className="w-5 h-5 text-white" />
                          ) : (
                            <PlaneLanding className="w-5 h-5 text-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-bold text-lg ${theme.text}`}>{flight.flight?.iata}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(flight.flight_status)}`}>
                              {getStatusIcon(flight.flight_status)} {getStatusText(flight.flight_status)}
                            </span>
                            {flight.live && (
                              <span className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-sky-900 text-sky-300' : 'bg-sky-100 text-sky-800'}`}>
                                📍 {t.live}
                              </span>
                            )}
                            {locInfo && (
                              <span className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-amber-900 text-amber-300' : 'bg-amber-100 text-amber-800'}`}>
                                {getCountryFlag(locInfo.countryCode)} {locInfo.country}
                              </span>
                            )}
                          </div>
                          <p className={`text-sm ${theme.textMuted}`}>{getAirlineName(flight)}</p>
                        </div>
                      </div>

                      {/* Route */}
                      <div className="hidden md:flex items-center gap-4 flex-1 justify-center">
                        <div className="text-right">
                          <p className={`font-semibold ${theme.text}`}>{flight.departure?.iata}</p>
                          <p className={`text-xs ${theme.textMuted} max-w-[120px] truncate`}>{getAirportName(flight, 'departure')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <div className={`w-20 h-0.5 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'} relative`}>
                            <Plane className="w-4 h-4 text-sky-500 absolute top-1/2 left-1/2 transform -translate-y-1/2 -translate-x-1/2" />
                          </div>
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        </div>
                        <div className="text-left">
                          <p className={`font-semibold ${theme.text}`}>{flight.arrival?.iata}</p>
                          <p className={`text-xs ${theme.textMuted} max-w-[120px] truncate`}>{getAirportName(flight, 'arrival')}</p>
                        </div>
                      </div>

                      {/* Time */}
                      <div className="text-right flex items-center gap-4">
                        <div>
                          <div className={`flex items-center gap-1 ${theme.text}`}>
                            <Clock className="w-4 h-4" />
                            <span className="font-mono font-bold">
                              {formatTime(flight.type === 'departure' ? flight.departure?.scheduled : flight.arrival?.scheduled)}
                            </span>
                          </div>
                          <p className={`text-xs ${theme.textMuted}`}>
                            {formatDate(flight.type === 'departure' ? flight.departure?.scheduled : flight.arrival?.scheduled)}
                          </p>
                        </div>
                        <ChevronDown className={`${theme.textMuted} transition-transform ${expandedFlight === index ? 'rotate-180' : ''}`} />
                      </div>
                    </div>

                    {/* Mobile Route */}
                    <div className={`md:hidden mt-3 pt-3 border-t ${theme.border}`}>
                      <div className={`flex items-center justify-between text-sm ${theme.textMuted}`}>
                        <span>{flight.departure?.iata} → {flight.arrival?.iata}</span>
                        {locInfo && <span>{getCountryFlag(locInfo.countryCode)} {locInfo.country}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedFlight === index && (
                    <div className={`px-4 pb-4 border-t ${theme.border} pt-4 ${darkMode ? 'bg-gray-900/50' : 'bg-gray-50'}`}>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className={theme.textMuted}>{t.departure}</p>
                          <p className={`font-semibold ${theme.text}`}>{getAirportName(flight, 'departure')}</p>
                          <p className={theme.textMuted}>{t.terminal} {flight.departure?.terminal || '-'} • {t.gate} {flight.departure?.gate || '-'}</p>
                        </div>
                        <div>
                          <p className={theme.textMuted}>{t.arrival}</p>
                          <p className={`font-semibold ${theme.text}`}>{getAirportName(flight, 'arrival')}</p>
                          <p className={theme.textMuted}>{t.terminal} {flight.arrival?.terminal || '-'} • {t.gate} {flight.arrival?.gate || '-'}</p>
                        </div>
                        <div>
                          <p className={theme.textMuted}>{t.scheduledDeparture}</p>
                          <p className={`font-semibold font-mono ${theme.text}`}>{formatTime(flight.departure?.scheduled)}</p>
                        </div>
                        <div>
                          <p className={theme.textMuted}>{t.scheduledArrival}</p>
                          <p className={`font-semibold font-mono ${theme.text}`}>{formatTime(flight.arrival?.scheduled)}</p>
                        </div>
                      </div>
                      
                      {/* Live coordinates section */}
                      {flight.live && (
                        <div className={`mt-4 pt-4 border-t ${theme.border}`}>
                          <div className="flex items-center gap-2 mb-3">
                            <Navigation className="w-4 h-4 text-green-500" />
                            <span className={`font-semibold ${theme.text}`}>{t.livePosition}</span>
                            {locInfo && (
                              <span className={`text-sm ${theme.textMuted}`}>
                                • {getCountryFlag(locInfo.countryCode)} {t.currentlyOver} {locInfo.city ? `${locInfo.city}, ` : ''}{locInfo.country}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-sm">
                            {locInfo && (
                              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3 col-span-2 md:col-span-1`}>
                                <div className="flex items-center gap-1 mb-1">
                                  <Flag className="w-3 h-3 text-amber-500" />
                                  <span className={theme.textMuted}>{t.country}</span>
                                </div>
                                <p className={`font-bold ${theme.text}`}>{getCountryFlag(locInfo.countryCode)} {locInfo.country}</p>
                              </div>
                            )}
                            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3`}>
                              <div className="flex items-center gap-1 mb-1">
                                <Compass className="w-3 h-3 text-sky-500" />
                                <span className={theme.textMuted}>{t.latitude}</span>
                              </div>
                              <p className={`font-mono font-bold ${theme.text}`}>{flight.live.latitude.toFixed(4)}°</p>
                            </div>
                            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3`}>
                              <div className="flex items-center gap-1 mb-1">
                                <MapPin className="w-3 h-3 text-sky-500" />
                                <span className={theme.textMuted}>{t.longitude}</span>
                              </div>
                              <p className={`font-mono font-bold ${theme.text}`}>{flight.live.longitude.toFixed(4)}°</p>
                            </div>
                            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3`}>
                              <div className="flex items-center gap-1 mb-1">
                                <Mountain className="w-3 h-3 text-sky-500" />
                                <span className={theme.textMuted}>{t.altitude}</span>
                              </div>
                              <p className={`font-mono font-bold ${theme.text}`}>{flight.live.altitude.toLocaleString()}м</p>
                            </div>
                            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3`}>
                              <div className="flex items-center gap-1 mb-1">
                                <Gauge className="w-3 h-3 text-sky-500" />
                                <span className={theme.textMuted}>{t.speed}</span>
                              </div>
                              <p className={`font-mono font-bold ${theme.text}`}>{flight.live.speed_horizontal} км/ц</p>
                            </div>
                            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3`}>
                              <div className="flex items-center gap-1 mb-1">
                                <Navigation className="w-3 h-3 text-sky-500" />
                                <span className={theme.textMuted}>{t.heading}</span>
                              </div>
                              <p className={`font-mono font-bold ${theme.text}`}>{flight.live.direction}°</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <footer className={`mt-12 text-center text-sm ${theme.textMuted} pb-8`}>
          <p>{t.footer}</p>
          <p className="mt-2">🇲🇳 {t.builtFor}</p>
        </footer>
      </main>
    </div>
  );
}
