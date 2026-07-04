import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';

function Solutions() {
  const navigate = useNavigate();
  const { triggerToast } = useRent();

  // Calculator State
  const [vehicles, setVehicles] = useState(5);
  const [rentalDays, setRentalDays] = useState(12);
  const [fleetTier, setFleetTier] = useState('eco'); // 'business' | 'eco' | 'premium'

  // Plan Tiers State
  const [selectedTier, setSelectedTier] = useState('enterprise');

  // FAQ State
  const [activeFaq, setActiveFaq] = useState(null);

  // Inquiry Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [fleetSize, setFleetSize] = useState('5 - 20 Vehicles');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Calculator Configuration
  const tierRates = {
    business: { name: 'Business Class', rate: 85, icon: 'directions_car' },
    eco: { name: 'Eco-Electric', rate: 110, icon: 'electric_car' },
    premium: { name: 'Executive Premium', rate: 160, icon: 'flight_class' }
  };

  // Memoized Calculator Outputs
  const calculatorResults = useMemo(() => {
    const dailyRate = tierRates[fleetTier].rate;
    const baseCost = vehicles * rentalDays * dailyRate;
    
    // Volume Discount
    let volumeDiscount = 0;
    if (vehicles >= 5 && vehicles < 15) volumeDiscount = 0.10; // 10%
    else if (vehicles >= 15 && vehicles < 30) volumeDiscount = 0.15; // 15%
    else if (vehicles >= 30) volumeDiscount = 0.25; // 25%

    // Multi-day Bonus Discount
    let daysDiscount = 0;
    if (rentalDays >= 10 && rentalDays < 20) daysDiscount = 0.05; // 5%
    else if (rentalDays >= 20) daysDiscount = 0.10; // 10%

    const totalDiscountRate = Math.min(volumeDiscount + daysDiscount, 0.30); // Capped at 30%
    const discountedTotal = Math.round(baseCost * (1 - totalDiscountRate));
    const savings = Math.round(baseCost - discountedTotal);

    return {
      dailyRate,
      baseCost,
      discountPercent: Math.round(totalDiscountRate * 100),
      discountedTotal,
      savings
    };
  }, [vehicles, rentalDays, fleetTier]);

  // Handle calculator CTA click to auto-fill form
  const handleApplyEstimate = () => {
    // Set estimation details into form state
    setCompany(company || 'Our Company');
    
    // Select fleet size dropdown
    if (vehicles <= 20) {
      setFleetSize('5 - 20 Vehicles');
    } else if (vehicles <= 100) {
      setFleetSize('20 - 100 Vehicles');
    } else {
      setFleetSize('100+ Global Assets');
    }

    // Populate message with estimate data
    setMessage(
      `Estimated Fleet Program Request:\n` +
      `- Vehicles: ${vehicles} x ${tierRates[fleetTier].name}\n` +
      `- Est. Days/Month: ${rentalDays} days per vehicle\n` +
      `- Estimated Quote: $${calculatorResults.discountedTotal.toLocaleString()}/month (Savings: $${calculatorResults.savings.toLocaleString()}/month)\n\n` +
      `We would like to get a formal quote for our corporate team.`
    );

    // Smooth scroll to form
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/inquiries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, company, fleetSize, message })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Submission failed.');
      }

      triggerToast('Thank you! Your business inquiry has been received. Our team will contact you within 24 hours.', 'success');
      
      // Reset form fields
      setName('');
      setEmail('');
      setCompany('');
      setFleetSize('5 - 20 Vehicles');
      setMessage('');
    } catch (err) {
      triggerToast(`Error submitting inquiry: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <main className="pt-20 bg-background text-on-surface">
      {/* Hero Section */}
      <section className="relative min-h-[650px] flex items-center overflow-hidden bg-gradient-to-br from-slate-50 via-slate-50 to-blue-50/40 py-20 border-b border-slate-100">
        {/* Subtle grid accent background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#131b2e 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }}></div>
        {/* Soft glowing ambient circle */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-100/30 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 grid lg:grid-cols-12 gap-12 items-center w-full relative z-10">
          {/* Left Text details */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-bold text-xs tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              Corporate Mobility Programs
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-headline font-black text-slate-900 tracking-tight leading-[1.1]">
              Scale Your Business <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700">Travel with Cablo.</span>
            </h1>
            
            <p className="text-on-surface-variant text-base sm:text-lg leading-relaxed max-w-xl">
              Simplify corporate travel and logistics. Access custom rental programs, integrated billing panels, and contactless digital key options built to optimize your team's movement with zero overhead.
            </p>
            
            {/* Quick Stat Badges */}
            <div className="grid grid-cols-2 gap-4 max-w-lg pt-2">
              <div className="flex items-center gap-3.5 p-3.5 bg-white rounded-2xl border border-slate-200/60 shadow-[0_2px_4px_rgba(0,0,0,0.01)]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-xl">verified_user</span>
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-sm">Full Coverage</h4>
                  <p className="text-xs text-slate-450 font-medium">Included liability waivers</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5 p-3.5 bg-white rounded-2xl border border-slate-200/60 shadow-[0_2px_4px_rgba(0,0,0,0.01)]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-xl">receipt_long</span>
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-sm">Consolidated Invoices</h4>
                  <p className="text-xs text-slate-450 font-medium">One monthly payment</p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                Inquire Now
                <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
              </button>
              <button 
                onClick={() => document.getElementById('savings-calculator')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-2 border-slate-200 hover:border-blue-600 text-slate-700 hover:text-blue-600 px-8 py-4 rounded-xl font-bold transition-all bg-white flex items-center justify-center gap-2 cursor-pointer"
              >
                Calculate Savings
                <span className="material-symbols-outlined text-sm font-bold">calculate</span>
              </button>
            </div>

            {/* Trust Logo Cloud */}
            <div className="pt-8 border-t border-slate-200/60">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Trusted by Leading Operations Teams</p>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-slate-400 text-xs font-black tracking-widest">
                <span className="opacity-80 hover:opacity-100 transition-opacity">APEX TECH</span>
                <span className="opacity-80 hover:opacity-100 transition-opacity">ZENITH CORP</span>
                <span className="opacity-80 hover:opacity-100 transition-opacity">DELOITTE</span>
                <span className="opacity-80 hover:opacity-100 transition-opacity">STRIPE</span>
                <span className="opacity-80 hover:opacity-100 transition-opacity">HUBSPOT</span>
              </div>
            </div>
          </div>

          {/* Right Visual Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none h-[320px] sm:h-[420px] lg:h-[500px]">
              {/* Outer Decorative Glow */}
              <div className="absolute inset-0 bg-blue-300/10 rounded-[2.5rem] blur-3xl transform rotate-6 scale-95 -z-10"></div>
              
              {/* Main Image Frame */}
              <div className="absolute inset-0 bg-slate-100 rounded-[2rem] overflow-hidden border border-slate-200/65 shadow-2xl">
                <img 
                  className="w-full h-full object-cover" 
                  alt="Corporate fleet luxury sedan" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTvA2ggVfJJs8SGDSQK_6BfzJ_tlWSILrIatH2cFrUF4siAFhGYd2v0hqceIzIuK9LyH58U7Ur-SrfyvK01WTdzTnN6AnUQhkN7Pvuo2Jy3q7jFIYzAnKizm_MDdhH8HogQf8V0kyI294RyRNGDdWACGhrPp-d4Q4zTqFYQ3xP-YonGzKVYwmJdlnTFn0niO19DDv3NNbNr6D0uLvbdQHwkcpxwHWKVDjyHiBwUcGvs7fOFfHqbyCljq4se9hvlR71FtOUA9JQn4M"
                />
              </div>

              {/* Floating Stat Card A - Top Right */}
              <div className="absolute -top-4 -right-4 bg-white border border-slate-100 rounded-2xl py-3.5 px-4.5 shadow-xl flex items-center gap-3 transition-transform hover:scale-105 duration-300">
                <span className="material-symbols-outlined text-green-600 bg-green-50 rounded-lg p-1 text-base font-bold">check_circle</span>
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider">99.8% Fleet Uptime</span>
              </div>

              {/* Floating Stat Card B - Bottom Left */}
              <div className="absolute -bottom-6 -left-6 bg-white border border-slate-100 rounded-2xl p-5 shadow-xl flex items-center gap-4 max-w-xs transition-transform hover:scale-105 duration-300">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined">groups</span>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-900 tracking-tight">500+</h4>
                  <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest leading-none mt-1">Corporate Partners</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fleet Services Grid */}
      <section className="py-20 bg-surface-container-low border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest">Tailored Offerings</span>
            <h2 className="text-3xl sm:text-4xl font-headline font-bold text-slate-900 tracking-tight">Enterprise Program Pillars</h2>
            <p className="text-on-surface-variant text-base leading-relaxed">
              Designed around frequency, predictability, and premium reliability. Experience flexible corporate car rentals that match your operations.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-150/70 hover:border-blue-100 group transition-all duration-300">
              <div className="aspect-[16/10] overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  alt="Executive sedan driver" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1kQvvTUTBCYruzeDwFz5WnQFA5O9TSz8wek_HLYfmcaHcaOarJJB0plOQzx0aoeVE6vIpiZXr7AZIKKYWdQTSqrQYOz-RlOwKw0aqTemAGWwW1my3MyjhOTd85w0UGzc7y_SabYe4md2ZcoKticrxt7G3ezpQrUnAiz2GNQoAdNDYvC0xD-3IetOcbcnw55GejJP1mzRm76inrQY3krG4n1YLoOBwr32OlUuuh7m2MpVTe8SDBOgViiYpzvwIxktUfkzvILi5j34"
                />
                <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold py-1 px-3 rounded-full">Executive Travel</div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="text-xl font-headline font-bold text-slate-900">Executive Transit</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed">
                  Premium luxury sedans and spacious SUVs for business travel, client pick-ups, and executive relocations.
                </p>
                <ul className="space-y-2 text-xs font-semibold text-slate-500 pt-2">
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-blue-600 text-sm">check_circle</span> Guaranteed model matching</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-blue-600 text-sm">check_circle</span> Contactless pick-up options</li>
                </ul>
              </div>
            </div>
            
            {/* Card 2 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-150/70 hover:border-blue-100 group transition-all duration-300">
              <div className="aspect-[16/10] overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  alt="Luxury SUV dashboard" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDtY6MwBDZUt13ATVwWeB7jzcc189i85GzUuYKQ_JpXVPXSaHVGsfoe-lgmZIIQ-8nI2GOvbtH4PDYt3B5N0wQvodNsDakDLYAEVcpZASB4XqKgpX94ELf7XWaQ8c0VoGECitWGb8vvKvsjhPhq5gltuEUGePt0dVi-LKeJgwMg43Fi9hEzloqxKVy67gnsXGL0MFWPcQa-v2PuXxGGZCT-6bAdaPZqqY4ctH_Cl5fpT53pIjRxniKTNGMxQeg-pLlp_HbHokVPzFk"
                />
                <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold py-1 px-3 rounded-full">Flexible Leasing</div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="text-xl font-headline font-bold text-slate-900">Long-Term Rentals</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed">
                  Monthly custom subscriptions and multi-month programs containing maintenance coverage and full liability protection.
                </p>
                <ul className="space-y-2 text-xs font-semibold text-slate-500 pt-2">
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-blue-600 text-sm">check_circle</span> Flexible subscription terms</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-blue-600 text-sm">check_circle</span> Included routine maintenance</li>
                </ul>
              </div>
            </div>
            
            {/* Card 3 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-150/70 hover:border-blue-100 group transition-all duration-300">
              <div className="aspect-[16/10] overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  alt="Airport VIP lounge terminal" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDmOYhNKbwswl96hjxB5QfOdBQAMtduQ3H04Z-QOcQrlAr_boorY705PEdGa4XW_y1iIRx4mW-J6YLgPlWbZifPxHvEAf6nax5utwlJOE2Ae12WvahR1VSDUztiQQwNFV9Cm-WZYHt0CLl2WENcYab9hBAvo8dRduCzWO6sjhniFR1R_92Tm4tY0X1mnu-qOxDdi7F1F-e83UpKefPteEpxTa9vieaxU3QqQYcbAo0ynD3fIhG_i3GydbkxYB_4LtS0iHyrWnJSyA"
                />
                <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold py-1 px-3 rounded-full">Aviation Hub Pool</div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="text-xl font-headline font-bold text-slate-900">Global Airport Pool</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed">
                  Dedicated airport drop-offs and pick-ups. Instant curb key handoffs for traveling executives at regional airports.
                </p>
                <ul className="space-y-2 text-xs font-semibold text-slate-500 pt-2">
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-blue-600 text-sm">check_circle</span> Multi-hub reservation panel</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-blue-600 text-sm">check_circle</span> Priority terminal pickup</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fleet Cost & Savings Calculator Section (LIGHT GRAY THEME) */}
      <section id="savings-calculator" className="py-20 bg-slate-100/80 border-b border-slate-200/60 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#131b2e 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }}></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 w-full relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left side: Inputs */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <span className="text-blue-600 font-bold text-xs uppercase tracking-widest">Interactive Calculator</span>
                <h2 className="text-3xl sm:text-4xl font-headline font-black tracking-tight mt-2 text-slate-900">Estimate Fleet Savings</h2>
                <p className="text-slate-550 text-sm md:text-base leading-relaxed mt-3">
                  Select your vehicle category, fleet size, and duration to estimate your monthly corporate discount.
                </p>
              </div>

              {/* Category Selector Tabs */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-450">Select Fleet Category</label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(tierRates).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => setFleetTier(key)}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all cursor-pointer ${
                        fleetTier === key
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/15'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <span className="material-symbols-outlined text-2xl mb-2">{value.icon}</span>
                      <span className="text-xs font-bold whitespace-nowrap">{value.name}</span>
                      <span className={`text-[10px] mt-1 ${fleetTier === key ? 'text-blue-100' : 'text-slate-400'}`}>${value.rate}/day</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-6">
                {/* Vehicles Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold text-slate-700">Number of Vehicles</span>
                    <span className="font-bold text-blue-600 text-sm bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">{vehicles} vehicles</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={vehicles}
                    onChange={(e) => setVehicles(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                    <span>1 Vehicle</span>
                    <span>15 Vehicles (10% Off)</span>
                    <span>30+ Vehicles (20% Off)</span>
                  </div>
                </div>

                {/* Days Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold text-slate-700">Days Rented per Month (per vehicle)</span>
                    <span className="font-bold text-blue-600 text-sm bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">{rentalDays} days/mo</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={rentalDays}
                    onChange={(e) => setRentalDays(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                    <span>1 Day</span>
                    <span>10 Days (5% Bonus)</span>
                    <span>20+ Days (10% Bonus)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side: Outputs Visual Panel */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 space-y-6 shadow-xl relative">
                {/* Decorative border accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-t-3xl"></div>
                
                <h3 className="text-lg font-bold text-slate-800">Monthly Fleet Estimate</h3>

                <div className="space-y-4 divide-y divide-slate-100">
                  <div className="flex justify-between items-center pb-3">
                    <span className="text-xs text-slate-455 font-semibold">Regular Fleet Cost</span>
                    <span className="text-sm font-semibold text-slate-400 line-through">${calculatorResults.baseCost.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between items-center py-3">
                    <span className="text-xs text-slate-455 font-semibold">Volume &amp; Length Discount</span>
                    <span className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg">
                      -{calculatorResults.discountPercent}% Off
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-3">
                    <span className="text-xs text-slate-455 font-bold">Estimated Monthly Savings</span>
                    <span className="text-base font-bold text-green-600">+${calculatorResults.savings.toLocaleString()}</span>
                  </div>

                  <div className="flex flex-col justify-center py-4">
                    <span className="text-[10px] text-slate-450 uppercase tracking-widest text-center font-bold">Estimated Quote</span>
                    <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 text-center tracking-tight mt-2">
                      ${calculatorResults.discountedTotal.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 text-center mt-2.5 font-semibold">Estimated monthly expenditure (taxes/insurance excluded)</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    onClick={handleApplyEstimate}
                    className="w-full bg-slate-900 hover:bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Apply Estimate to Inquiry
                    <span className="material-symbols-outlined text-sm font-bold">assignment</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Program Tiers Section */}
      <section className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest">Pricing Structure</span>
            <h2 className="text-3xl sm:text-4xl font-headline font-bold text-slate-900 tracking-tight">Flexible Corporate Plans</h2>
            <p className="text-on-surface-variant text-base leading-relaxed">
              Choose the program size that suits your corporate scope. Upgrade, downgrade, or pause plans as travel needs fluctuate.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* Plan 1 */}
            <div 
              onClick={() => setSelectedTier('starter')}
              className={`bg-white rounded-3xl p-8 border cursor-pointer transition-all duration-300 flex flex-col justify-between relative hover:shadow-xl ${
                selectedTier === 'starter'
                  ? 'border-blue-600 ring-2 ring-blue-600/10 shadow-lg'
                  : 'border-slate-200/60 shadow-sm'
              }`}
            >
              <div className="space-y-6">
                {selectedTier === 'starter' && (
                  <span className="absolute top-4 right-4 text-xs font-bold text-blue-600 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm font-bold">check</span> Active Selection
                  </span>
                )}
                <div>
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">05 - 20 Vehicles</span>
                  <h3 className="text-2xl font-headline font-bold text-slate-900 mt-1">Starter Business</h3>
                  <p className="text-on-surface-variant text-xs mt-2 leading-relaxed">Excellent for startups and localized corporate travel requirements.</p>
                </div>

                <div className="text-slate-900 flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tight">10%</span>
                  <span className="text-xs text-slate-500 font-semibold">Average Tier Discount</span>
                </div>

                <ul className="space-y-3.5 text-xs text-slate-650 font-semibold pt-4 border-t border-slate-100">
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Standard airport pickup &amp; drop</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Basic monthly reporting</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Digital contactless keys</li>
                  <li className="flex items-center gap-3 text-slate-400 line-through"><span className="material-symbols-outlined text-sm">close</span> Dedicated account manager</li>
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setFleetSize('5 - 20 Vehicles');
                    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                    selectedTier === 'starter'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/50'
                  }`}
                >
                  Select Plan
                </button>
              </div>
            </div>

            {/* Plan 2 */}
            <div 
              onClick={() => setSelectedTier('enterprise')}
              className={`bg-white rounded-3xl p-8 border cursor-pointer transition-all duration-300 flex flex-col justify-between relative hover:shadow-xl ${
                selectedTier === 'enterprise'
                  ? 'border-blue-600 ring-2 ring-blue-600/10 shadow-lg'
                  : 'border-slate-200/60 shadow-sm'
              }`}
            >
              <div className="space-y-6">
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-black tracking-widest uppercase py-1 px-4 rounded-full shadow-md">
                  Most Popular
                </span>
                {selectedTier === 'enterprise' && (
                  <span className="absolute top-4 right-4 text-xs font-bold text-blue-600 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm font-bold">check</span> Active Selection
                  </span>
                )}
                <div>
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">20 - 100 Vehicles</span>
                  <h3 className="text-2xl font-headline font-bold text-slate-900 mt-1">Enterprise Fleet</h3>
                  <p className="text-on-surface-variant text-xs mt-2 leading-relaxed">Perfect for regional companies with frequent logistics requirements.</p>
                </div>

                <div className="text-slate-900 flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tight">18%</span>
                  <span className="text-xs text-slate-500 font-semibold">Average Tier Discount</span>
                </div>

                <ul className="space-y-3.5 text-xs text-slate-650 font-semibold pt-4 border-t border-slate-100">
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Priority airport terminal access</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Consolidated monthly billing</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Dedicated support coordinator</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Complimentary vehicle upgrades</li>
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setFleetSize('20 - 100 Vehicles');
                    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                    selectedTier === 'enterprise'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/50'
                  }`}
                >
                  Select Plan
                </button>
              </div>
            </div>

            {/* Plan 3 */}
            <div 
              onClick={() => setSelectedTier('global')}
              className={`bg-white rounded-3xl p-8 border cursor-pointer transition-all duration-300 flex flex-col justify-between relative hover:shadow-xl ${
                selectedTier === 'global'
                  ? 'border-blue-600 ring-2 ring-blue-600/10 shadow-lg'
                  : 'border-slate-200/60 shadow-sm'
              }`}
            >
              <div className="space-y-6">
                {selectedTier === 'global' && (
                  <span className="absolute top-4 right-4 text-xs font-bold text-blue-600 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm font-bold">check</span> Active Selection
                  </span>
                )}
                <div>
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">100+ Global Assets</span>
                  <h3 className="text-2xl font-headline font-bold text-slate-900 mt-1">Global Custom</h3>
                  <p className="text-on-surface-variant text-xs mt-2 leading-relaxed">Fully tailored configurations for multinational enterprise networks.</p>
                </div>

                <div className="text-slate-900 flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tight">25%+</span>
                  <span className="text-xs text-slate-500 font-semibold">Custom Volume Discount</span>
                </div>

                <ul className="space-y-3.5 text-xs text-slate-650 font-semibold pt-4 border-t border-slate-100">
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Multi-hub aviation coordinator</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Dedicated account director</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> API billing panel integrations</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-blue-600 text-sm">done</span> Custom liability waivers</li>
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setFleetSize('100+ Global Assets');
                    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                    selectedTier === 'global'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/50'
                  }`}
                >
                  Select Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client Testimonials */}
      <section className="py-20 bg-surface-container-low border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest">Client Feedback</span>
            <h2 className="text-3xl sm:text-4xl font-headline font-bold text-slate-900 tracking-tight">Trusted by Corporate Teams</h2>
            <p className="text-on-surface-variant text-base leading-relaxed">
              Read how fleet coordination manager tools and priority invoicing simplify corporate travel for operations teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm space-y-6 hover:shadow-md transition-shadow">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-yellow-500 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                ))}
              </div>
              <p className="text-slate-655 text-xs sm:text-sm leading-relaxed italic">
                "Switching our corporate fleet to Cablo saved us 22% in monthly travel expenses. The priority support manager handles bookings and changes instantly without us having to call support."
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-black text-sm flex items-center justify-center">SJ</div>
                <div>
                  <h4 className="text-slate-900 font-bold text-sm">Sarah Jenkins</h4>
                  <p className="text-xs text-slate-400">Chief Operations Officer, ApexTech</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm space-y-6 hover:shadow-md transition-shadow">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-yellow-500 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                ))}
              </div>
              <p className="text-slate-655 text-xs sm:text-sm leading-relaxed italic">
                "Consolidated billing and receipt forwarding are lifesavers for our finance team. The electric SUV pool is also a huge hit among our sustainable-focused employees."
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-black text-sm flex items-center justify-center">DC</div>
                <div>
                  <h4 className="text-slate-900 font-bold text-sm">David Chen</h4>
                  <p className="text-xs text-slate-400">Director of Procurement, Zenith</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm space-y-6 hover:shadow-md transition-shadow">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-yellow-500 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                ))}
              </div>
              <p className="text-slate-655 text-xs sm:text-sm leading-relaxed italic">
                "For premium executive transit during large regional conferences, Cablo's vehicle fleet quality and key coordination are unmatched. Best-in-class service model."
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-black text-sm flex items-center justify-center">MM</div>
                <div>
                  <h4 className="text-slate-900 font-bold text-sm">Marcus Miller</h4>
                  <p className="text-xs text-slate-400">Founder, Elite Events</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accordion FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6 md:px-12 w-full">
          <div className="text-center mb-16 space-y-4">
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest font-body">Questions Answered</span>
            <h2 className="text-3xl sm:text-4xl font-headline font-bold text-slate-900 tracking-tight">Corporate Program FAQs</h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "What is included in the corporate insurance package?",
                a: "Our corporate plans include customized physical damage waivers and third-party liability coverage up to $1M. You can choose to supplement this or integrate your corporate fleet insurance directly into our billing panel."
              },
              {
                q: "How does automated consolidated billing work?",
                a: "Instead of employees submitting separate receipts, all trips are compiled into a single monthly PDF and CSV invoice sent directly to your finance administrator. You can group invoicing by departments, cost centers, or individual offices."
              },
              {
                q: "Can we add multiple drivers to our corporate account?",
                a: "Yes. With our Enterprise and Global plans, you can invite unlimited drivers to your corporate console. Each user downloads the Cablo app, verifies their corporate email, and instantly requests reservations under your account policy."
              },
              {
                q: "Are digital contactless keys supported for all corporate vehicles?",
                a: "Over 85% of our current fleet supports digital contactless key access directly via the Cablo app. Travel executives can skip the terminal check-in counter, walk straight to their assigned vehicle, unlock it via app bluetooth, and immediately drive off."
              }
            ].map((faq, idx) => (
              <div 
                key={idx} 
                className="border border-slate-150/70 rounded-2xl overflow-hidden transition-all duration-300 bg-surface-container-lowest"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex justify-between items-center p-6 text-left font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-headline">{faq.q}</span>
                  <span className={`material-symbols-outlined transition-transform duration-300 text-blue-500 font-bold text-xl ${activeFaq === idx ? 'rotate-180' : ''}`}>
                    keyboard_arrow_down
                  </span>
                </button>
                <div 
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    activeFaq === idx ? 'max-h-60 opacity-100 border-t border-slate-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="p-6 text-xs sm:text-sm text-slate-650 leading-relaxed font-medium bg-slate-50/50">
                    {faq.a}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="contact-form" className="py-20 bg-surface-container-low relative overflow-hidden border-t border-slate-200/50">
        <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center mb-16 space-y-4">
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest">Connect with Us</span>
            <h2 className="text-3xl sm:text-4xl font-headline font-black text-slate-900 tracking-tight">Begin Your Program</h2>
            <p className="text-on-surface-variant text-base leading-relaxed">
              Partner with Cablo Car Rental for a reliable and cost-effective business travel program.
            </p>
          </div>
          
          <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-slate-150 relative">
            {/* Small subtle visual card accent */}
            <div className="absolute top-0 left-1/4 right-1/4 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-b-full"></div>
            
            <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Full Name</label>
                <input 
                  required 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-150 focus:border-blue-600 rounded-xl p-4 focus:ring-1 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-400 text-slate-800 text-sm font-semibold" 
                  placeholder="Julian Sterling" 
                  type="text"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Business Email</label>
                <input 
                  required 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-150 focus:border-blue-600 rounded-xl p-4 focus:ring-1 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-400 text-slate-800 text-sm font-semibold" 
                  placeholder="julian@company.com" 
                  type="email"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Company Name</label>
                <input 
                  required 
                  value={company} 
                  onChange={(e) => setCompany(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-150 focus:border-blue-600 rounded-xl p-4 focus:ring-1 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-400 text-slate-800 text-sm font-semibold" 
                  placeholder="Acme Corporation" 
                  type="text"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Estimated Fleet Size</label>
                <select 
                  value={fleetSize} 
                  onChange={(e) => setFleetSize(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-150 focus:border-blue-600 rounded-xl p-4 focus:ring-1 focus:ring-blue-600 outline-none transition-all text-slate-800 text-sm font-semibold cursor-pointer"
                >
                  <option>5 - 20 Vehicles</option>
                  <option>20 - 100 Vehicles</option>
                  <option>100+ Global Assets</option>
                </select>
              </div>
              <div className="md:col-span-2 space-y-2 mt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Describe Your Fleet Needs</label>
                <textarea 
                  required 
                  value={message} 
                  onChange={(e) => setMessage(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-150 focus:border-blue-600 rounded-xl p-4 focus:ring-1 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-400 text-slate-800 text-sm font-semibold resize-none" 
                  placeholder="Let us know what vehicles or rental dates you are looking for..." 
                  rows="5"
                ></textarea>
              </div>
              
              <div className="md:col-span-2 pt-6">
                <button 
                  disabled={submitting} 
                  className="w-full bg-slate-900 text-white py-4 rounded-xl font-headline font-bold text-base hover:bg-blue-600 transition-all shadow-md active:scale-[0.99] active:shadow-sm disabled:opacity-50 cursor-pointer" 
                  type="submit"
                >
                  {submitting ? 'Submitting Form...' : 'Submit Corporate Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
        
        {/* Decorative Blur Element */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-100 rounded-full blur-[100px] -z-10"></div>
      </section>
    </main>
  );
}

export default Solutions;
