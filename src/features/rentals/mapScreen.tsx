import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Listing {
  id: string;
  name: string;
  rate?: string;
  price?: string;
  quantity?: string;
  photo_url: string;
  phone: string;
  village: string;
  lat: number;
  lng: number;
  is_available: boolean;
}

const seed: Listing[] = [
  { id: 'r1', name: 'ट्रैक्टर किराया', rate: '₹500/घंटा', photo_url: 'https://via.placeholder.com/800x800?text=Tractor', phone: '919999999999', village: 'दानापुर, पटना', lat: 25.5941, lng: 85.1376, is_available: true },
  { id: 'r2', name: 'रोटावेटर किराया', rate: '₹400/घंटा', photo_url: 'https://via.placeholder.com/800x800?text=Rotavator', phone: '919888888888', village: 'बिहटा, पटना', lat: 25.5372, lng: 84.9580, is_available: true },
  { id: 'p1', name: 'धान (Basmati Rice)', price: '₹2200', quantity: '5 क्विंटल', photo_url: 'https://via.placeholder.com/800x800?text=Rice', phone: '919666666666', village: 'मसौढ़ी, पटना', lat: 25.4900, lng: 84.9000, is_available: true }
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function MapScreen() {
  const [activePin, setActivePin] = useState<any>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [activeCat, setActiveCat] = useState('सभी');
  const mapRef = useRef<L.Map | null>(null);

  const userPosIcon = L.divIcon({
    className: 'halkiraya-pin',
    html: `<div style="font-size:20px;line-height:1;animation:pulse 2s infinite;">📍</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  });

  const listingsWithDist = userPos
    ? seed.map((p) => ({ ...p, dist: haversineKm(userPos.lat, userPos.lng, p.lat, p.lng) }))
    : seed.map((p) => ({ ...p, dist: null }));
  const filtered = Array.isArray(listingsWithDist)
    ? listingsWithDist.filter((p) => activeCat === 'सभी' || p.name.includes(activeCat))
    : [];
  const sorted = userPos
    ? [...filtered].sort((a, b) => (a.dist ?? Infinity) - (b.dist ?? Infinity))
    : filtered;

  const handleLocate = () => {
    if (!navigator.geolocation) return;
    setIsTracking(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setUserPos({ lat: latitude, lng: longitude });
        setAccuracyMeters(accuracy);
        mapRef.current?.flyTo([latitude, longitude], 13, { animate: true, duration: 1.5 });
      },
      () => {
        setIsTracking(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 }
    );
  };

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setUserPos({ lat: latitude, lng: longitude });
        setAccuracyMeters(accuracy);
        mapRef.current?.flyTo([latitude, longitude], 13, { animate: true, duration: 1.5 });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 }
    );
  }, []);

  const emojiIcon = (emoji: string) =>
    L.divIcon({
      className: 'halkiraya-pin',
      html: `<div style="font-size:24px;line-height:1;">${emoji}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });
  return (
    <div className="min-h-[100vh] bg-[#F8FAF8] flex flex-col overflow-x-hidden">
      <div className="relative flex-1 min-h-[62dvh] w-full">
        <div className="absolute top-4 left-4 z-50 flex gap-2 overflow-x-auto px-2 py-1">
          {['सभी', 'ट्रैक्टर', 'रोटावेटर', 'धान', 'गेहूँ'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${activeCat === cat ? 'bg-[#0D47A1] text-white border-[#0D47A1]' : 'bg-white text-[#1E293B] border-slate-200 shadow-sm'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <MapContainer ref={mapRef} center={[25.5941, 85.1376]} zoom={12} className="w-full h-full" style={{ height: '100%' }}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution='&copy; OpenStreetMap &copy; CARTO' subdomains="abcd" maxZoom={19} />
          {sorted.map((p) => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={emojiIcon('🚜')}>
              <Popup onClose={() => setActivePin(null)}>
                <div style={{ minWidth: '220px', fontSize: '14px' }}>
                  <div style={{ fontWeight: '600' }}>{p.name}</div>
                  <div>{p.village}</div>
                  {p.rate && <div style={{ fontSize: '12px', marginTop: '2px' }}>{p.rate}</div>}
                  {userPos && p.dist !== null && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{p.dist.toFixed(1)} किमी दूर</div>}
                </div>
              </Popup>
            </Marker>
          ))}
          {userPos && (
            <Marker position={[userPos.lat, userPos.lng]} icon={userPosIcon} />
          )}
          {userPos && accuracyMeters !== null && (
            <Circle center={[userPos.lat, userPos.lng]} radius={accuracyMeters} color="#2563EB" fillOpacity={0.1} />
          )}
        </MapContainer>
      </div>
      <button
        style={{
          position: 'absolute',
          right: '1rem',
          bottom: '1rem',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: '#fff',
          border: '2px solid #e2e8f0',
          boxShadow: '0 2px 12px rgba(15,23,42,0.08)',
          zIndex: 1000,
          cursor: 'pointer',
          outline: 'none',
        }}
        onClick={handleLocate}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          style={{ width: '20px', height: '20px', color: '#2563EB' }}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2v6l4 2" />
          <path d="M12 2v6l-4 2" />
        </svg>
      </button>
      {isTracking && (
        <div
          style={{
            position: 'absolute',
            right: '10px',
            bottom: '10px',
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: '#2563EB',
            boxShadow: '0 0 0 6px rgba(37,99,235,0.3)',
            zIndex: 1000,
            animation: 'pulse-ring 2s infinite',
          }}
        />
      )}
      {activePin && (
        <div style={{ position: 'fixed', bottom: '72px', left: 0, right: 0, backgroundColor: '#fff', padding: '16px', borderRadius: '16px 16px 0 0' }}>
          <div>{activePin.name}</div>
          <button onClick={() => setActivePin(null)}>बंद करें</button>
        </div>
      )}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.6; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 1; }
          70% { transform: scale(2.2); opacity: 0; }
          100% { transform: scale(0.8); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
