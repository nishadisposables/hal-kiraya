import React from 'react';
import { TopBanner } from './features/ads/TopBanner';

const bottomTabStyles = {
  padding: '8px 0',
  textAlign: 'center',
  borderTop: '2px solid #E2E8F0',
  borderBottom: '2px solid #E2E8F0',
};

export default function App() {
  const tabs = [
    { label: '🗺️ खोजें', path: '/map' },
    { label: '➕ जोड़ें', path: '/add' },
    { label: '📒 खेत खाता', path: '/khata' },
  ];

  const [activeIndex, setActiveIndex] = React.useState(0);

  return (
    <div style={{ minHeight: '100vh' }}>
      <TopBanner />
      <nav style={{ display: 'flex', backgroundColor: '#F8FAF8', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            style={{
              ...bottomTabStyles,
              flex: 1,
              backgroundColor: activeIndex === i ? '#E3F2FD' : 'transparent',
              color: activeIndex === i ? '#0D47A1' : '#1E293B',
            }}
            onClick={() => setActiveIndex(i)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {/* Content per tab would be rendered here */}
    </div>
  );
}
