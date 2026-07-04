import React, { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { USA_LOCATIONS } from '../data/locationsData';

// Isolated clock component — ticks every second WITHOUT re-rendering parent
const LiveClock = memo(function LiveClock({ timezone }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    if (!timezone) return;
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch (e) {
      console.error('Timezone formatter initialization error', e);
      return;
    }

    const updateClock = () => {
      try {
        setTime(formatter.format(new Date()));
      } catch (e) {
        console.error('Timezone formatting error', e);
      }
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [timezone]);

  return <span className="text-lg font-bold text-white tabular-nums tracking-wide">{time || '--:--:--'}</span>;
});

// Memoized Hub Card — only re-renders when its own props change
const HubCard = memo(function HubCard({ hub, isActive, onSelect }) {
  return (
    <div
      onClick={() => onSelect(hub)}
      className={`group p-6 rounded-3xl bg-white transition-all duration-300 cursor-pointer ${
        isActive 
          ? 'shadow-[0_12px_24px_-8px_rgba(37,99,235,0.12)] ring-1 ring-blue-500/20 scale-[1.01]' 
          : 'hover:shadow-md hover:scale-[1.005]'
      }`}
    >
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              hub.type === 'Airport' 
                ? 'bg-amber-50 text-amber-700' 
                : 'bg-indigo-50 text-indigo-700'
            }`}>
              {hub.type}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{hub.code}</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-850 leading-snug group-hover:text-slate-900 transition-colors pt-1">
            {hub.name}
          </h3>
          <p className="text-xs text-slate-450 font-semibold flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">location_on</span>
            {hub.city}, {hub.state}
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider">Active Hub</span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100/50 flex items-center justify-between text-xs font-semibold text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-slate-400">schedule</span>
          <span className="text-[10px] tracking-wide">{hub.hours}</span>
        </div>
        <span className="material-symbols-outlined text-slate-450 group-hover:translate-x-1 transition-transform text-[18px]">arrow_forward</span>
      </div>
    </div>
  );
});

function Locations() {
  const navigate = useNavigate();
  const { triggerToast } = useRent();
  const [selectedHub, setSelectedHub] = useState(USA_LOCATIONS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Ref for focus navigation
  const showcaseRef = useRef(null);

  // Search filter logic
  const filteredHubs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q && activeCategory === 'All') return USA_LOCATIONS;

    return USA_LOCATIONS.filter(hub => {
      const matchesSearch = !q || 
        hub.name.toLowerCase().includes(q) ||
        hub.city.toLowerCase().includes(q) ||
        hub.code.toLowerCase().includes(q) ||
        hub.state.toLowerCase().includes(q);
      const matchesCategory = activeCategory === 'All' || hub.type === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  const handleSelectHub = useCallback((hub) => {
    setSelectedHub(hub);
    setTimeout(() => {
      showcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }, []);

  const handleBrowseFleet = useCallback((hub) => {
    navigate(`/search?location=${encodeURIComponent(hub.city)}`);
  }, [navigate]);

  const handleCategoryChange = useCallback((cat) => {
    setActiveCategory(cat);
    const matches = USA_LOCATIONS.filter(h => cat === 'All' || h.type === cat);
    if (matches.length > 0 && !matches.find(m => m.id === selectedHub?.id)) {
      setSelectedHub(matches[0]);
    }
  }, [selectedHub]);

  // Safe instructions helper
  const getInstructions = useCallback((hub) => {
    if (!hub) return '';
    return hub.instructions || `Head to the ${hub.name} concierge desk. Contactless key extraction via the Cablo app and premium customer support are available 24/7 for all pre-booked vehicles.`;
  }, []);

  return (
    <main className="min-h-screen pt-32 pb-24 px-8 md:px-12 lg:px-16 max-w-7xl mx-auto space-y-12 bg-slate-50 text-slate-800">
      
      {/* 1. Header & Finder Controls Section */}
      <section className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.015)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Executive Network</span>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">Cablo USA Hubs</h1>
          <p className="text-slate-450 text-xs font-semibold">Select from our 50 premier USA terminal locations to view live operations and filter fleet availability.</p>
        </div>
        
        {/* Finder Box: Search + Category Pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:max-w-md">
          {/* Search Box */}
          <div className="flex-grow relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
            <input 
              type="text" 
              placeholder="Search US cities, airports, or states..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500/20 focus:bg-white transition-all placeholder:text-slate-400 shadow-inner"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
          
          {/* Category Tabs */}
          <div className="flex gap-1.5 flex-shrink-0">
            {['All', 'Airport', 'City Center'].map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border-none ${
                  activeCategory === cat 
                    ? 'bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.15)]' 
                    : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-850 shadow-sm'
                }`}
              >
                {cat === 'All' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Responsive Hub Cards Grid Section */}
      <section className="space-y-4">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Available Terminals ({filteredHubs.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-h-[380px] overflow-y-auto pr-2 scrollbar-thin">
          {filteredHubs.length > 0 ? (
            filteredHubs.map((hub) => (
              <HubCard
                key={hub.id}
                hub={hub}
                isActive={selectedHub?.id === hub.id}
                onSelect={handleSelectHub}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-16 bg-white rounded-3xl shadow-sm">
              <span className="material-symbols-outlined text-slate-350 text-5xl">travel_explore</span>
              <p className="text-slate-450 text-sm font-bold mt-3">No concierge hubs match your query.</p>
              <button onClick={() => { setSearchQuery(''); setActiveCategory('All'); }} className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer border-none shadow-md shadow-blue-100">Clear Filters</button>
            </div>
          )}
        </div>
      </section>

      {/* 3. Premier Hub Showcase & Concierge Operations Section */}
      <section ref={showcaseRef} className="space-y-4">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Selected Terminal Showcase</h2>
        
        {selectedHub ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Terminal Core Info Card (Sleek Dark Slate theme) */}
            <div className="lg:col-span-1 bg-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden group">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl group-hover:bg-blue-600/20 transition-colors"></div>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                    Executive Hub
                  </span>
                  <span className="text-xs font-black text-slate-450 uppercase bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                    {selectedHub.code}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-black tracking-tight leading-tight">{selectedHub.name}</h3>
                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5 leading-normal">
                    <span className="material-symbols-outlined text-slate-500 text-[16px]">location_on</span>
                    {selectedHub.address}
                  </p>
                </div>
              </div>

              {/* Added Premium Features list to resolve empty spaces */}
              <div className="space-y-3 bg-slate-800/40 p-4.5 rounded-2xl border border-slate-800/50">
                <span className="block text-[8px] font-black uppercase text-slate-400 tracking-wider">Premium Conveniences</span>
                <ul className="space-y-2.5 text-[10px] font-extrabold text-slate-300">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px] text-blue-400">check_circle</span>
                    VIP Private Lounge Access
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px] text-blue-400">check_circle</span>
                    Express Key-less Handover
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px] text-blue-400">check_circle</span>
                    Dedicated Butler Service
                  </li>
                </ul>
              </div>

              {/* Local weather & time widgets */}
              <div className="border-t border-slate-800/80 pt-6 grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-[8px] font-black uppercase text-slate-500 tracking-widest">Local Time</span>
                  <LiveClock timezone={selectedHub.timezone} />
                </div>
                <div className="flex items-center gap-2 border-l border-slate-800/80 pl-4">
                  <span className="material-symbols-outlined text-blue-400 text-xl">{selectedHub.weatherIcon}</span>
                  <div>
                    <span className="block text-[8px] font-black uppercase text-slate-500 tracking-widest">{selectedHub.weatherDesc}</span>
                    <span className="text-base font-bold text-white">{selectedHub.weatherTemp}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Concierge Guidelines & Actions Panel */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50 flex flex-col justify-between space-y-6">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-600 text-lg">concierge</span>
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Cablo VIP Concierge Guide</h4>
                </div>
                
                {/* Guidelines Checklist */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2 p-4 bg-slate-50/50 rounded-2xl border border-slate-100/85">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-xs">01</div>
                    <h5 className="text-xs font-bold text-slate-900">Arrive & Meet</h5>
                    <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Head directly to the desk or locate your dedicated Cablo butler standing by at arrivals.</p>
                  </div>
                  
                  <div className="space-y-2 p-4 bg-slate-50/50 rounded-2xl border border-slate-100/85">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-xs">02</div>
                    <h5 className="text-xs font-bold text-slate-900">Key Pick-up</h5>
                    <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Use the Cablo app for secure key extraction or complete paperless check-in with your butler.</p>
                  </div>
                  
                  <div className="space-y-2 p-4 bg-slate-50/50 rounded-2xl border border-slate-100/85">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-xs">03</div>
                    <h5 className="text-xs font-bold text-slate-900">Drive Away</h5>
                    <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Your vehicle is pre-conditioned, fueled, and parked in the premium VIP lane ready to go.</p>
                  </div>
                </div>

                {/* Additional instructions */}
                <div className="bg-blue-50/30 border border-blue-500/10 p-5 rounded-2xl space-y-1.5">
                  <span className="block text-[8px] font-black uppercase text-blue-600 tracking-wider">Terminal-Specific Instructions</span>
                  <p className="text-xs font-semibold text-slate-650 leading-relaxed">
                    {getInstructions(selectedHub)}
                  </p>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-slate-100/50">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-450 flex-grow">
                  <span className="material-symbols-outlined text-[16px] text-slate-400">schedule</span>
                  <span>Hours of Operation: <strong className="text-slate-700">{selectedHub.hours}</strong></span>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                  <button 
                    onClick={() => triggerToast(`Direct Line Concierge Support: ${selectedHub.phone}`, 'info')}
                    className="flex-1 sm:flex-none whitespace-nowrap px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-bold transition-all cursor-pointer border-none"
                  >
                    Call Support
                  </button>
                  <button 
                    onClick={() => handleBrowseFleet(selectedHub)}
                    className="flex-1 sm:flex-none whitespace-nowrap px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-md shadow-blue-100 flex items-center justify-center gap-1.5 border-none"
                  >
                    Browse Fleet
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-100/80 p-12 rounded-3xl flex flex-col items-center justify-center text-center space-y-3">
            <span className="material-symbols-outlined text-slate-350 text-4xl">travel_explore</span>
            <p className="text-slate-450 text-xs font-bold">Select a terminal hub from the network list above to view operational concierge details.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default Locations;
