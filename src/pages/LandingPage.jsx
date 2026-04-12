import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';

function LandingPage() {
  const navigate = useNavigate();
  const { searchParams, updateSearchParams } = useRent();

  const handleSearch = () => {
    navigate('/search');
  };

  return (
    <main>
      <section className="relative min-h-[90vh] flex items-center pt-12">
        <div className="absolute inset-0 z-0">
          <img alt="Striking Hero Car" className="w-full h-full object-cover grayscale contrast-[1.1]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCoR80a7NTAAoXiveMw6A7SeDpJ2Wg5CejFIKkOXsx9wKwu-CCidTzJVM_5COU0AGFCTQF0aXr9Owdp-i08gOuD6shaPz8C8L4shRUY9Th5ZV761TaSSj2M5DGD5Hc3ALu1DCiXap6SJfDMDHCikeFF6nKmQ0aD3SoHwUuqYMTPSlYWwxMgeyxKgXRilgkQdh7ayZPhJwMd7dlWnZCQaAqFciKGO_52o5xK4YDRn94bH2N-y_HdJwZc2QS92OcfKfJkF5BMBYcs920"/>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c111d] via-[#0c111d]/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c111d] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 w-full px-12 max-w-7xl mx-auto">
          <div className="max-w-4xl pt-12">
            <span className="inline-block text-[#316bf3] font-black tracking-[0.4em] uppercase mb-4 text-sm">Engineered Excellence</span>
            <h1 className="text-6xl md:text-7xl lg:text-[6rem] font-black tracking-tighter leading-[0.9] mb-8 text-white">
              Travel on <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20">Your Terms</span>
            </h1>
            <p className="text-xl text-white/60 max-w-xl leading-relaxed mb-12 font-medium">
              Bespoke mobility solutions for the discerning traveler. Experience precision engineering and curated comfort in every mile.
            </p>
            <div className="glass-card p-1.5 items-center flex flex-wrap max-w-4xl backdrop-blur-md rounded-full shadow-2xl border border-white/20 bg-[#0c111d]/40 group hover:bg-[#0c111d]/60 transition-all duration-300">
              <div className="flex-1 min-w-[150px] px-6 py-3 border-r border-white/10">
                <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/50 mb-1">Location</label>
                <input 
                  className="w-full bg-transparent border-none p-0 text-white placeholder:text-white/30 focus:ring-0 text-sm font-bold outline-none" 
                  placeholder="Airport or City" 
                  type="text"
                  value={searchParams.location}
                  onChange={(e) => updateSearchParams({ location: e.target.value })}
                />
              </div>
              <div className="flex-1 min-w-[150px] px-6 py-3 border-r border-white/10">
                <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/50 mb-1">Dates</label>
                <input 
                  className="w-full bg-transparent border-none p-0 text-white placeholder:text-white/30 focus:ring-0 text-sm font-bold outline-none" 
                  placeholder="Select Timeline" 
                  type="text"
                  value={searchParams.pickupDate}
                  onChange={(e) => updateSearchParams({ pickupDate: e.target.value })}
                />
              </div>
              <div className="flex-1 min-w-[150px] px-6 py-3 relative">
                <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/50 mb-1">Experience</label>
                <select className="w-full bg-transparent border-none p-0 text-white focus:ring-0 text-sm font-bold outline-none appearance-none cursor-pointer">
                  <option className="text-black">Executive Sedan</option>
                  <option className="text-black">Grand Adventure</option>
                  <option className="text-black">The E-Suite</option>
                </select>
                <span className="material-symbols-outlined absolute right-6 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none text-lg">expand_more</span>
              </div>
              <button 
                onClick={handleSearch}
                className="bg-[#316bf3] text-white font-black px-8 py-3.5 uppercase tracking-[0.15em] text-xs hover:bg-white hover:text-[#316bf3] transition-all rounded-full shadow-[0_0_20px_rgba(49,107,243,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] active:scale-95"
              >
                Initiate Voyage
              </button>
            </div>
          </div>
        </div>
        <div className="absolute right-12 bottom-24 hidden lg:block">
          <p className="floating-label text-[10px] font-black tracking-[0.5em] uppercase text-white/20">Scroll to explore the collective</p>
        </div>
      </section>
      
      <section className="py-16 md:py-24 px-4 md:px-8 bg-light-bg text-on-surface relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16 flex flex-col items-start">
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-8 bg-gradient-to-r from-[#0c111d] to-secondary bg-clip-text text-transparent">Our Premium Fleet</h2>
            <div className="h-[3px] w-32 bg-[#316bf3] mb-8"></div>
            <p className="text-xl md:text-2xl text-on-surface/50 max-w-2xl font-medium leading-relaxed">
              A strictly curated selection of high-performance vehicles, maintaining the highest standards of precision and luxury.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 grid-rows-2 gap-8 lg:h-[800px]">
            <div className="md:col-span-8 md:row-span-1 border border-[#0c111d]/10 bento-card flex flex-col md:flex-row group shadow-sm hover:shadow-2xl bg-white">
              <div className="md:w-3/5 h-[300px] md:h-full overflow-hidden">
                <img alt="Sedan Category" className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCECPnJf8PK2mQu9yFgOwCUWI8Gwqp4pcfsqahiX1tH_CsSpfJ-r7sTI0tQNJtLJNDh_0IUSs91yJRL6LKh89SAKvO6ZaQdsPTuJT4tVcoBj9g9jsEtvFL1h86tX6dD2vl6beBy_t6tRJm2wRZi_eX8w5Q3EGOZh07gXzKvcb1b9NXiqjYkx3uyTYR_1hULHiNhllrFMrmdQi2M6XDzK3nLDuMc7eKrl_3jcpFSVU7xq4YF6hpID9updwGEZab1mhANCfoGTMFAbQU"/>
              </div>
              <div className="md:w-2/5 p-6 md:p-8 flex flex-col justify-center">
                <span className="text-[#316bf3] font-black uppercase tracking-[0.3em] text-xs mb-4">Category 01</span>
                <h3 className="text-2xl md:text-3xl font-bold mb-6 text-[#0c111d]">Executive Sedans</h3>
                <p className="text-on-surface/60 mb-8 leading-relaxed">Quiet luxury for professional pursuits. Features acoustic glass and Nappa leather interiors. Designed for those who lead.</p>
                <div className="flex gap-8 text-[11px] font-black uppercase tracking-widest text-on-surface/40">
                  <span className="flex items-center gap-2"><i className="material-symbols-outlined text-lg text-[#316bf3]">airline_seat_recline_extra</i> 4 Seats</span>
                  <span className="flex items-center gap-2"><i className="material-symbols-outlined text-lg text-[#316bf3]">luggage</i> 2 Large Bags</span>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-4 md:row-span-2 border border-[#0c111d]/10 bento-card group shadow-sm hover:shadow-2xl bg-white flex flex-col min-h-[600px]">
              <div className="h-1/2 overflow-hidden flex-shrink-0">
                <img alt="SUV Category" className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD0rLwiAsWez80oHdgeesPjsRqUelQxYn7iPMBFz7cHNl1iAgBHU2t8xvTAVQQMQe9OfhpYSNeA-ausJACnzYxwUXbOmvnFfg8zkXsmpwelwnOc-qDvSmEw0oqHZiZ01FzI9FC6MosUIHkNubSnGW0ZhCb-3CbIbxOBWSJWIYv6UPAq07FY1YTh8pmZPkprl7cNvqwm-_RoYTIa3byjepyjjRujqljj6OJ-3PwCkHBZG4sIdKUDEb78MkMH2yRsyQv1a9RJHuFLj-A"/>
              </div>
              <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <span className="text-[#316bf3] font-black uppercase tracking-[0.3em] text-xs mb-4 block">Category 02</span>
                  <h3 className="text-2xl md:text-3xl font-bold mb-6 text-[#0c111d]">Grand Adventure</h3>
                  <p className="text-on-surface/60 mb-8 leading-relaxed">Capacious and capable for every terrain. All-wheel drive with adaptive air suspension.</p>
                </div>
                <button 
                  onClick={() => navigate('/search')}
                  className="group flex items-center gap-4 text-xs font-black uppercase tracking-widest self-start text-[#316bf3] cursor-pointer"
                >
                  Explore Capability <span className="material-symbols-outlined transition-transform group-hover:translate-x-2">east</span>
                </button>
              </div>
            </div>
            
            <div className="md:col-span-8 md:row-span-1 border border-[#0c111d]/10 bento-card flex flex-col md:flex-row-reverse group shadow-sm hover:shadow-2xl bg-white">
              <div className="md:w-3/5 h-[300px] md:h-full overflow-hidden">
                <img alt="Electric Category" className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPrvcb0gIZ471tNcuaibI-T_0cY0Y7RIO1jz6uuRTsygyfYRodEz8TEb6hFoVDt3hQFNWMKpbK-OlpfFnXPYnzsrUSthMJ2K9CYWPY0DCAm9y044JqyVdy2XvAfoJGYnY9e7Spox3U61AxHNm68P7r7g2uWfCB6CUGs7nTRW8G39zQvMUUlSfSqKboIdLltoFWh7tNgkhh-qL_nVcHfxmnBFYbMcrX_nBgVoDVdzk5QIay17TzHpju10fFw9BGmW9cM373JI7SziU"/>
              </div>
              <div className="md:w-2/5 p-6 md:p-8 flex flex-col justify-center">
                <span className="text-[#316bf3] font-black uppercase tracking-[0.3em] text-xs mb-4">Category 03</span>
                <h3 className="text-2xl md:text-3xl font-bold mb-6 text-[#0c111d]">The E-Suite</h3>
                <p className="text-on-surface/60 mb-8 leading-relaxed">Sustainable performance without compromise. Instant torque and zero emission travel.</p>
                <div className="flex gap-8 text-[11px] font-black uppercase tracking-widest text-on-surface/40">
                  <span className="flex items-center gap-2"><i className="material-symbols-outlined text-lg text-[#316bf3]">bolt</i> 400mi Range</span>
                  <span className="flex items-center gap-2"><i className="material-symbols-outlined text-lg text-[#316bf3]">ev_station</i> Supercharge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="py-16 md:py-24 bg-light-bg text-on-surface relative border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="relative w-full rounded-[40px] overflow-hidden mb-16 h-[400px] md:h-[500px] flex items-center">
            <div className="absolute inset-0 z-0 opacity-20 grayscale brightness-125">
              <img alt="Lifestyle Experience" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAHX_pRhQLoTHpn0Ujtt58V7GtLVxY2l8BfcKxwvySFxvwZ0H9v67CedUXMxoyMhtHONxpdmXtvyngjAJGN0uGjUhWpBr5OJwpSvj6PHa0Ru44p5gTNJ9euSlSXqeb03ivbUA_kdOLlC25QbtilHAbQ-omHQuPyOomvpYdC83z6Fckn93w4vy9zg_6lf_OWok7_B8rhHWmBDIiJL6NeeBkUwyiYwc4Xijs_AGQ1O1D1kNQX9GujlczxQZKoxlAU5SZjEGlyNtENXmA"/>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-light-bg via-light-bg/80 to-transparent"></div>
            <div className="relative z-10 p-8 md:p-20 max-w-4xl">
              <div className="mb-8">
                <span className="text-4xl md:text-5xl font-black text-[#316bf3] block">0%</span>
                <p className="text-xs font-black uppercase tracking-[0.4em] mt-2 text-[#0c111d]">Friction during handover</p>
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-8 leading-tight text-[#0c111d]">The <br/><span className="text-[#316bf3]">Experience</span></h2>
              <p className="text-xl md:text-2xl text-on-surface/60 leading-relaxed max-w-2xl font-medium">
                We've re-engineered the rental process to prioritize your time and comfort. Architecture in motion.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-white p-6 md:p-8 rounded-[24px] shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6 group hover:-translate-y-2 hover:shadow-xl transition-all duration-500 border border-black/5">
              <div className="w-16 h-16 md:w-24 md:h-24 flex-shrink-0 flex items-center justify-center bg-light-bg rounded-2xl group-hover:bg-[#316bf3] group-hover:text-white transition-all">
                <span className="material-symbols-outlined text-2xl md:text-3xl">contactless</span>
              </div>
              <div className="flex-1">
                <h4 className="text-2xl md:text-3xl font-bold mb-4 text-[#0c111d]">Contactless</h4>
                <p className="text-on-surface/50 text-sm leading-relaxed">Arrive and drive. Use our digital key technology.</p>
              </div>
            </div>
            <div className="bg-white p-6 md:p-8 rounded-[24px] shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6 group hover:-translate-y-2 hover:shadow-xl transition-all duration-500 border border-black/5">
              <div className="w-16 h-16 md:w-24 md:h-24 flex-shrink-0 flex items-center justify-center bg-light-bg rounded-2xl group-hover:bg-[#316bf3] group-hover:text-white transition-all">
                <span className="material-symbols-outlined text-2xl md:text-3xl">concierge</span>
              </div>
              <div className="flex-1">
                <h4 className="text-2xl md:text-3xl font-bold mb-4 text-[#0c111d]">Concierge</h4>
                <p className="text-on-surface/50 text-sm leading-relaxed">Dedicated specialists available 24/7 to adjust itineraries.</p>
              </div>
            </div>
            <div className="bg-white p-6 md:p-8 rounded-[24px] shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6 group hover:-translate-y-2 hover:shadow-xl transition-all duration-500 border border-black/5">
              <div className="w-16 h-16 md:w-24 md:h-24 flex-shrink-0 flex items-center justify-center bg-light-bg rounded-2xl group-hover:bg-[#316bf3] group-hover:text-white transition-all">
                <span className="material-symbols-outlined text-2xl md:text-3xl">cleaning_services</span>
              </div>
              <div className="flex-1">
                <h4 className="text-2xl md:text-3xl font-bold mb-4 text-[#0c111d]">Pristine Protocol</h4>
                <p className="text-on-surface/50 text-sm leading-relaxed">Meticulous 50-point inspection and sanitation.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-[#0c111d] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-12">
            <div className="max-w-3xl">
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-8 text-white">Global Presence</h2>
              <p className="text-xl md:text-2xl text-white/40 font-medium">Available in major metropolitan hubs. Our network ensures consistent quality wherever you land.</p>
            </div>
            <div className="flex gap-4">
              <div className="bg-[#316bf3] px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-white">Expansion Active</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-px bg-white/5">
            <div className="bg-[#0c111d] p-6 md:p-8 hover:bg-white/5 transition-colors">
              <span className="text-[#316bf3] font-black text-xs uppercase mb-4 block">North America</span>
              <h3 className="text-2xl md:text-3xl font-bold mb-2 text-white">New York</h3>
              <p className="text-white/30 text-sm">JFK & Manhattan Elite Hub</p>
            </div>
            <div className="bg-[#0c111d] p-6 md:p-8 hover:bg-white/5 transition-colors">
              <span className="text-[#316bf3] font-black text-xs uppercase mb-4 block">Europe</span>
              <h3 className="text-2xl md:text-3xl font-bold mb-2 text-white">London</h3>
              <p className="text-white/30 text-sm">Heathrow & Mayfair Base</p>
            </div>
            <div className="bg-[#0c111d] p-6 md:p-8 hover:bg-white/5 transition-colors">
              <span className="text-[#316bf3] font-black text-xs uppercase mb-4 block">Asia Pacific</span>
              <h3 className="text-2xl md:text-3xl font-bold mb-2 text-white">Tokyo</h3>
              <p className="text-white/30 text-sm">Haneda & Ginza District</p>
            </div>
            <div className="bg-[#0c111d] p-6 md:p-8 hover:bg-white/5 transition-colors">
              <span className="text-[#316bf3] font-black text-xs uppercase mb-4 block">Middle East</span>
              <h3 className="text-2xl md:text-3xl font-bold mb-2 text-white">Dubai</h3>
              <p className="text-white/30 text-sm">DXB & Downtown Terminal</p>
            </div>
          </div>
          <div className="mt-16 md:mt-24 h-[400px] md:h-[500px] relative overflow-hidden group">
            <img alt="Global Map" className="w-full h-full object-cover opacity-20 grayscale brightness-150 transition-transform duration-[10s] group-hover:scale-110" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDa-9s-GbAhzwRUcZFIFVPBe7ae3IFmQ4dNU_DFqKYJuiGVr704IEwla1rzwdIVFwiDdFg9cstXTJGfvNv8SeaSZaWQI5m5HIsGIJtx3gK_h17Ls5HX3tlBkcSZDy4qoV1dfrHbmizJVOp8FEs5MCcSkGtGT9_cOwvvrE2c96BIWwKRCrv8u0D0IZIf1rtcu-4DqwLBEfbDScDGzpDby-JB2T8FYO46lI6eNCZgwgVKO2vlKkD7MGe_UqnYKAYbhFxg-efPWCyOcDY"/>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="glass-card p-6 md:p-8 text-center max-w-lg mx-4">
                <span className="material-symbols-outlined text-[#316bf3] text-5xl mb-6">explore</span>
                <h4 className="text-2xl md:text-3xl font-black mb-4 uppercase tracking-tighter text-white">Next Expansion</h4>
                <p className="text-white/60 mb-8 leading-relaxed text-sm md:text-base">Opening in Paris-Charles de Gaulle and Singapore Changi in Summer 2024. Elevating the standard across continents.</p>
                <button onClick={() => navigate('/locations')} className="text-xs font-black uppercase tracking-widest text-[#316bf3] border-b border-[#316bf3] pb-1">Request New Location</button>
              </div>
            </div>
            <div className="absolute top-[30%] left-[25%] w-2 h-2 bg-[#316bf3] rounded-full shadow-[0_0_20px_#316bf3] animate-pulse"></div>
            <div className="absolute top-[35%] left-[45%] w-2 h-2 bg-[#316bf3] rounded-full shadow-[0_0_20px_#316bf3] animate-pulse"></div>
            <div className="absolute top-[28%] left-[75%] w-2 h-2 bg-[#316bf3] rounded-full shadow-[0_0_20px_#316bf3] animate-pulse"></div>
            <div className="absolute top-[45%] left-[62%] w-2 h-2 bg-[#316bf3] rounded-full shadow-[0_0_20px_#316bf3] animate-pulse"></div>
          </div>
        </div>
      </section>
      
      <section className="py-16 md:py-24 bg-white text-[#0c111d]">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-12 md:mb-20 text-center text-[#0c111d]">Voices of Precision</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#0c111d]/5">
            <div className="p-8 md:p-12 border-b md:border-b-0 md:border-r border-[#0c111d]/5 flex flex-col justify-center">
              <span className="material-symbols-outlined text-4xl md:text-6xl text-[#0c111d]/10 mb-8">format_quote</span>
              <p className="text-xl md:text-3xl font-black leading-tight mb-12 italic text-[#0c111d]">"The Precision Collective lives up to its name. From the cleanliness of the SUV to the seamless handoff, it's the only service I trust."</p>
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[#0c111d]/5">
                  <img alt="Julian Vance" className="w-full h-full object-cover grayscale" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXWcgX4iR9jcHqxDH0GVTEvhnLUbiCXy_EeGu_QppIvNeokXo05aqWaOk0P9nBrUCNisLcrzHRrXfQxqzbMZi9toeeSXZ1ABrsHKwv6KKmD-nkdfFqG2YpEpCIXkvvXgG5UAtRESCoLGrpL9HG-srfkb94Y8gHgTNObDpvCa6DyKyBSyFyFN2tg9pAQhkQU4WszYagrvtd4TUKPSG5SqVZzOY11PPz1pz-k9TrHUSXWuVUGitzj38knE8uu80kjlDkHI71WykO4Sw"/>
                </div>
                <div>
                  <h5 className="font-black uppercase tracking-widest text-[#0c111d]">Julian Vance</h5>
                  <p className="text-xs font-bold opacity-40 text-[#0c111d]">Global Logistics Director</p>
                </div>
              </div>
            </div>
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <span className="material-symbols-outlined text-4xl md:text-6xl text-[#0c111d]/10 mb-8">format_quote</span>
              <p className="text-xl md:text-3xl font-black leading-tight mb-12 italic text-[#0c111d]">"In an industry where every detail matters, Stratos delivers. The Nappa leather interiors were pristine, and the contactless tech worked flawlessly."</p>
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[#0c111d]/5">
                  <img alt="Elena Rossi" className="w-full h-full object-cover grayscale" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKZUSfXwSNDe_nVpEmQ1tXRPbcwGzpveKJEOQDyC6h11eoflF-9aqF5uUDmP9c-z-zm5SCzL_POSD5_p9NFBbBK8Hyjpl-NnHRBJw6EGtdIGSwM1WMT8s5P0rCRW4xnrwrARrvAtwnrS-8cmpimSBbA4M-3Nlz3szmDanSI0G7yBZBzzkbAl17-LrMu7PAky4drbRfANwC5M7Z7BtxKsfGw49_8bl_C5c1QQ5N44yyMAs0XreFr8o6juXlUd8jx6MgZW7YHnBKraU"/>
                </div>
                <div>
                  <h5 className="font-black uppercase tracking-widest text-[#0c111d]">Elena Rossi</h5>
                  <p className="text-xs font-bold opacity-40 text-[#0c111d]">Luxury Hospitality Consultant</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-[#0c111d] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-12 items-center gap-12">
            <div className="col-span-12 lg:col-span-6 z-10">
              <span className="text-[#316bf3] font-black tracking-[0.4em] uppercase mb-8 block text-sm">Mobilize Your World</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-12 leading-none text-white">The Keys to Luxury, <br/><span className="text-white/40">In Your Pocket.</span></h2>
              <p className="text-xl text-white/40 mb-16 max-w-md leading-relaxed">
                Download The Precision App to unlock contactless entry, track your chauffeur, and manage bookings across the globe.
              </p>
              <div className="flex flex-wrap gap-6">
                <button onClick={() => alert('App integration pending')} className="flex items-center gap-4 bg-white text-[#0c111d] px-8 md:px-10 py-4 md:py-5 hover:bg-[#316bf3] hover:text-white transition-all">
                  <span className="material-symbols-outlined text-2xl">phone_iphone</span>
                  <div className="text-left">
                    <p className="text-[10px] uppercase font-black opacity-50">App Store</p>
                    <p className="text-lg font-black">Download</p>
                  </div>
                </button>
                <button onClick={() => alert('App integration pending')} className="flex items-center gap-4 border border-white/20 text-white px-8 md:px-10 py-4 md:py-5 hover:bg-white hover:text-[#0c111d] transition-all">
                  <span className="material-symbols-outlined text-2xl">play_store_installed</span>
                  <div className="text-left">
                    <p className="text-[10px] uppercase font-black opacity-50">Google Play</p>
                    <p className="text-lg font-black">Get It Now</p>
                  </div>
                </button>
              </div>
            </div>
            <div className="col-span-12 lg:col-span-6 relative mt-12 md:mt-0">
              <div className="absolute inset-0 bg-[#316bf3]/20 blur-[200px] -z-10 rounded-full"></div>
              <div className="relative transform lg:translate-x-12 lg:rotate-6 scale-110">
                <img alt="App Interface" className="w-full h-auto grayscale brightness-75 drop-shadow-[0_50px_100px_rgba(0,0,0,0.8)]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBq1xQloeuQ9rjtCtj0nj6dhp3PkdWvxVLoexiopLLs0EaHrK4B5zgdqITHS-cECLvY1X9osx5mT1Gu_3fcCK9arDv_CCMjomqV1K6D6C5RLCHEATX4XFl5g6JfrYFdni_77b6-ue5u9CJ3XUhyhDhYZm3mk-5UqMFnSKy4XRF7QiJ3Q7NTsJlBrK38rNW0p9BqIb2FcRoUIV_629LxcsM-bpMhbpqWo0KkQwTmfY3haTRwrFCTCEYFFVp9WVp1Wwv2nP6WejvXeZ8"/>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-24 md:h-24 bg-[#316bf3] rounded-full flex items-center justify-center shadow-2xl">
                  <span className="material-symbols-outlined text-white text-2xl md:text-3xl">key</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
