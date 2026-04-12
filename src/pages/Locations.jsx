import React from 'react';
import { useNavigate } from 'react-router-dom';

function Locations() {
  const navigate = useNavigate();
  return (
    <main className="flex h-[calc(100vh-80px)] mt-20 overflow-hidden">
      {/* Left Panel: Global Hubs List */}
      <section className="w-full lg:w-[480px] bg-surface flex flex-col z-20 shadow-2xl relative">
        <div className="p-12 border-b border-outline-variant/20 bg-surface-container-low">
          <h1 className="text-4xl font-headline font-extrabold text-primary tracking-tighter mb-2">Global Hubs</h1>
          <p className="text-on-surface-variant font-medium">Select a destination to view availability.</p>
          <div className="mt-6 flex gap-2">
            <div className="flex-1 relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input className="w-full bg-surface-container-lowest border-none rounded-lg py-3 pl-10 pr-4 focus:ring-2 focus:ring-secondary text-sm" placeholder="Search cities or airports" type="text" />
            </div>
            <button className="p-3 bg-surface-container-lowest rounded-lg text-primary border border-outline-variant/20">
              <span className="material-symbols-outlined">tune</span>
            </button>
          </div>
        </div>
        
        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto hide-scrollbar p-6 space-y-4 bg-surface-container-low/50">
          
          {/* Hub Card 1: Active */}
          <div className="group bg-surface-container-lowest p-6 rounded-xl border-l-4 border-secondary shadow-sm transition-all duration-300 hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-secondary bg-secondary/10 px-2 py-1 rounded">Primary Hub</span>
                <h3 className="text-xl font-headline font-bold text-primary mt-2">London Heathrow</h3>
              </div>
              <span className="material-symbols-outlined text-secondary" style={{fontVariationSettings: "'FILL' 1"}}>location_on</span>
            </div>
            <div className="space-y-2 text-sm text-on-surface-variant mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs">map</span>
                <span>Terminal 5, TW6 2GA, United Kingdom</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs">call</span>
                <span>+44 20 7946 0000</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/search')} className="flex-1 bg-secondary text-on-secondary py-3 rounded-lg font-headline font-bold text-sm transition-all hover:bg-secondary-container">Browse Fleet</button>
              <button onClick={() => alert('Branch details dashboard module pending.')} className="px-4 py-3 bg-surface-container text-primary rounded-lg font-bold text-sm transition-all hover:bg-surface-container-high">Details</button>
            </div>
          </div>
          
          {/* Hub Card 2 */}
          <div className="group bg-surface-container-lowest/60 p-6 rounded-xl border border-transparent hover:border-outline-variant/30 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60 bg-surface-container px-2 py-1 rounded">Signature Hub</span>
                <h3 className="text-xl font-headline font-bold text-primary mt-2">JFK New York</h3>
              </div>
              <span className="material-symbols-outlined text-outline">location_on</span>
            </div>
            <div className="space-y-2 text-sm text-on-surface-variant mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs">map</span>
                <span>Terminal 4, Queens, NY 11430, USA</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/search')} className="flex-1 bg-primary text-on-primary py-3 rounded-lg font-headline font-bold text-sm transition-all hover:opacity-90">Browse Fleet</button>
              <button onClick={() => alert('Branch details dashboard module pending.')} className="px-4 py-3 bg-surface-container text-primary rounded-lg font-bold text-sm transition-all hover:bg-surface-container-high">Details</button>
            </div>
          </div>
          
          {/* Hub Card 3 */}
          <div className="group bg-surface-container-lowest/60 p-6 rounded-xl border border-transparent hover:border-outline-variant/30 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60 bg-surface-container px-2 py-1 rounded">MENA Region Hub</span>
                <h3 className="text-xl font-headline font-bold text-primary mt-2">Dubai International</h3>
              </div>
              <span className="material-symbols-outlined text-outline">location_on</span>
            </div>
            <div className="space-y-2 text-sm text-on-surface-variant mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs">map</span>
                <span>Private Plaza, Al Garhoud, Dubai</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/search')} className="flex-1 bg-primary text-on-primary py-3 rounded-lg font-headline font-bold text-sm transition-all hover:opacity-90">Browse Fleet</button>
              <button onClick={() => alert('Branch details dashboard module pending.')} className="px-4 py-3 bg-surface-container text-primary rounded-lg font-bold text-sm transition-all hover:bg-surface-container-high">Details</button>
            </div>
          </div>

          {/* Hub Card 4 */}
          <div className="group bg-surface-container-lowest/60 p-6 rounded-xl border border-transparent hover:border-outline-variant/30 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60 bg-surface-container px-2 py-1 rounded">Alpine Hub</span>
                <h3 className="text-xl font-headline font-bold text-primary mt-2">Zurich Airport</h3>
              </div>
              <span className="material-symbols-outlined text-outline">location_on</span>
            </div>
            <div className="space-y-2 text-sm text-on-surface-variant mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs">map</span>
                <span>Circle 1, 8058 Zürich, Switzerland</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/search')} className="flex-1 bg-primary text-on-primary py-3 rounded-lg font-headline font-bold text-sm transition-all hover:opacity-90">Browse Fleet</button>
              <button onClick={() => alert('Branch details dashboard module pending.')} className="px-4 py-3 bg-surface-container text-primary rounded-lg font-bold text-sm transition-all hover:bg-surface-container-high">Details</button>
            </div>
          </div>
        </div>
      </section>

      {/* Right Panel: Interactive Map (Visual Mockup) */}
      <section className="hidden lg:block flex-1 relative bg-primary overflow-hidden">
        {/* Map Background Overlay */}
        <div className="absolute inset-0 grayscale opacity-40 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2074&auto=format&fit=crop')]"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-transparent pointer-events-none"></div>
        
        {/* Map Interactive UI Elements */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Mock Map Pins */}
          <div className="relative">
            {/* Pin London */}
            <div className="absolute -top-32 -left-48 animate-pulse">
              <div className="flex flex-col items-center">
                <div className="bg-secondary text-on-secondary px-3 py-1 rounded-full text-xs font-bold mb-1 shadow-lg">London Heathrow</div>
                <div className="w-4 h-4 bg-secondary rounded-full border-2 border-white shadow-xl"></div>
              </div>
            </div>
            {/* Pin NYC */}
            <div className="absolute -top-10 -left-96">
              <div className="flex flex-col items-center">
                <div className="bg-white text-primary px-3 py-1 rounded-full text-xs font-bold mb-1 shadow-lg">JFK New York</div>
                <div className="w-4 h-4 bg-white rounded-full border-2 border-secondary shadow-xl"></div>
              </div>
            </div>
            {/* Pin Dubai */}
            <div className="absolute top-20 left-40">
              <div className="flex flex-col items-center">
                <div className="bg-white text-primary px-3 py-1 rounded-full text-xs font-bold mb-1 shadow-lg">Dubai Int.</div>
                <div className="w-4 h-4 bg-white rounded-full border-2 border-secondary shadow-xl"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Map Controls */}
        <div className="absolute right-8 top-12 flex flex-col gap-2">
          <button onClick={() => alert('Map integration SDK pending.')} className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all">
            <span className="material-symbols-outlined">add</span>
          </button>
          <button onClick={() => alert('Map integration SDK pending.')} className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all">
            <span className="material-symbols-outlined">remove</span>
          </button>
          <button onClick={() => alert('Map integration SDK pending.')} className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all mt-4">
            <span className="material-symbols-outlined">fullscreen</span>
          </button>
        </div>
        
        {/* Hub Selector Scrubber (Architectural Concierge Touch) */}
        <div className="absolute bottom-12 left-12 right-12 glass-card p-6 rounded-2xl flex items-center justify-between border border-white/10 shadow-2xl">
          <div className="flex gap-4">
            <div className="h-12 w-1 bg-secondary rounded-full"></div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant text-slate-200">Selected Destination</p>
              <p className="text-lg font-headline font-black tracking-tight text-white">London, United Kingdom</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase text-slate-300">Local Time</p>
              <p className="text-lg font-headline font-bold text-white">14:42 GMT</p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30"></div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase text-slate-300">Weather</p>
              <p className="text-lg font-headline font-bold text-white">18°C / Overcast</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Locations;
