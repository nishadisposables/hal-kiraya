import React from 'react';
import { TopBanner } from './features/ads/TopBanner';
import { MapScreen } from './features/rentals/mapScreen';
import { UploadScreen } from './features/rentals/uploadScreen';
import KhataScreen from './features/khata/khataScreen';

export default function App() {
  const tabs = [
    { id: 'map', label: '🗺️ खोजें', component: <MapScreen /> },
    { id: 'upload', label: '➕ जोड़ें', component: <UploadScreen /> },
    { id: 'khata', label: '📒 खेत खाता', component: <KhataScreen /> },
  ];

  const [activeIndex, setActiveIndex] = React.useState(0);

  return (
    <div className="max-w-md mx-auto min-h-[100dvh] bg-[#F8FAF8] text-[#1E293B] shadow-xl relative">
      <TopBanner />
      <div className="overflow-y-auto pb-24">
        {tabs[activeIndex].component}
      </div>
      <nav className={`fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md flex justify-around items-center pt-1 pb-2`}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            className={`flex flex-col items-center gap-1 px-2 min-h-[48px] transition ${i === activeIndex ? 'bg-[#E8F5E9] rounded-full text-[#1B5E20]' : 'text-[#64748B]'}`}
            onClick={() => setActiveIndex(i)}
            aria-pressed={i === activeIndex}
          >
            <span className="text-lg">{tab.label.split(' ')[0]}</span>
            <span className="text-[10px] font-semibold leading-none">{tab.label.split(' ')[1]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
