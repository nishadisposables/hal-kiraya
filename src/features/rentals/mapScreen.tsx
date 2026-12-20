import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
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

export function MapScreen() {
  const [activePin, setActivePin] = useState<any>(null);
  const emojiIcon = (emoji: string) =>
    L.divIcon({
      className: 'halkiraya-pin',
      html: `<div style="font-size:24px;line-height:1;">${emoji}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAF8' }}>
      <div style={{ height: '48vh' }}>
        <MapContainer center={[25.5941, 85.1376]} zoom={12} style={{ height: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap' />
          {seed.map((p) => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={emojiIcon('🚜')}>
              <Popup onClose={() => setActivePin(null)}>
                <div style={{ minWidth: '200px' }}>{p.name}<br />{p.village}</div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {activePin && (
        <div style={{ position: 'fixed', bottom: '72px', left: 0, right: 0, backgroundColor: '#fff', padding: '16px', borderRadius: '16px 16px 0 0' }}>
          <div>{activePin.name}</div>
          <button onClick={() => setActivePin(null)}>बंद करें</button>
        </div>
      )}
    </div>
  );
}
