import React from 'react';
import { TopBanner } from './features/ads/TopBanner';
import { MapScreen } from './features/rentals/mapScreen';
import { UploadScreen } from './features/rentals/uploadScreen';
import { KhataScreen } from './features/khata/khataScreen';

const bottomTabStyles = {
  padding: '8px 0',
  textAlign: 'center',
  borderTop: '2px solid #E2E8F0',
  borderBottom: '2px solid #E2E8F0',
};

export default function App() {
  const tabs = [
    { label: '🗺️ खोजें', component: <MapScreen /> },
    { label: '➕ जोड़ें', component: <UploadScreen /> },
    { label: '📒 खेत खाता', component: <KhataScreen /> },
  ];

  const [activeIndex, setActiveIndex] = React.useState(0);

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#F8FAF8', color: '#1E293B', paddingBottom: '72px', boxSizing: 'border-box' }}>
      <TopBanner />
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTop: '1px solid #E2E8F0', zIndex: 40 }}>
        <div style={{ display: 'flex', padding: '8px 4px' }}>
          {tabs.map((tab, i) => (
            <button
              key={i}
              style={{ ...bottomTabStyles, flex: 1, backgroundColor: activeIndex === i ? '#E3F2FD' : 'transparent', color: activeIndex === i ? '#0D47A1' : '#1E293B', cursor: 'pointer' }}
              onClick={() => setActiveIndex(i)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>
      <div style={{ marginBottom: 72 }}>{tabs[activeIndex].component}</div>
    </div>
  );
}
