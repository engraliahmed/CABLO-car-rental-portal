import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';
import { USA_LOCATIONS } from '../data/locationsData';
import { EXTRAS_OPTIONS, calculateBookingBreakdown } from '../data/bookingRules';
import { MOCK_GALLERY_IMAGES, getVehicleSpecs } from '../data/vehicleSpecs';


function VehicleDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { searchParams, updateBooking, updateSearchParams } = useRent();
  
  const [car, setCar] = useState(null);
  const [fleet, setFleet] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Interactive Options States
  const [protection, setProtection] = useState(true);
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Inline configuration states
  const [locationSearch, setLocationSearch] = useState(searchParams.location || '');
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showValidationWarning, setShowValidationWarning] = useState(false);
  const sidebarLocationRef = useRef(null);
  const sidebarPickupRef = useRef(null);
  const sidebarDropoffRef = useRef(null);

  // Sync edits if searchParams changed externally
  useEffect(() => {
    setLocationSearch(searchParams.location || '');
  }, [searchParams.location]);

  // Click outside listener for sidebar location dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (sidebarLocationRef.current && !sidebarLocationRef.current.contains(e.target)) {
        setShowLocationDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const hasMissingParams = !searchParams.location || !searchParams.pickupDate || !searchParams.dropoffDate;

  // Filter locations for sidebar search
  const filteredLocations = useMemo(() => {
    const q = locationSearch.toLowerCase().trim();
    if (!q) return USA_LOCATIONS;
    return USA_LOCATIONS.filter(loc => 
      loc.name.toLowerCase().includes(q) ||
      loc.city.toLowerCase().includes(q) ||
      loc.code.toLowerCase().includes(q) ||
      loc.state.toLowerCase().includes(q)
    );
  }, [locationSearch]);

  // Group filtered locations by state
  const groupedLocations = useMemo(() => {
    const groups = {};
    filteredLocations.forEach(loc => {
      if (!groups[loc.state]) {
        groups[loc.state] = [];
      }
      groups[loc.state].push(loc);
    });
    return groups;
  }, [filteredLocations]);

  const getTomorrowDateString = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }, []);

  const getMinDropoffDateString = useMemo(() => {
    if (!searchParams.pickupDate) {
      const dayAfterTomorrow = new Date();
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
      return dayAfterTomorrow.toISOString().split('T')[0];
    }
    const pickup = new Date(searchParams.pickupDate);
    pickup.setDate(pickup.getDate() + 1);
    return pickup.toISOString().split('T')[0];
  }, [searchParams.pickupDate]);

  const formatDateDisplay = useCallback((dateStr, defaultText = 'Select Date') => {
    if (!dateStr) return defaultText;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }, []);

  // Fetch current vehicle & whole fleet list (for similar vehicles recommendations)
  useEffect(() => {
    const fetchVehicleDetails = async () => {
      try {
        setLoading(true);
        // Fetch current vehicle details
        const res = await fetch(`${API_BASE_URL}/api/vehicles/${id}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Vehicle details not found.');
        }
        setCar(data);
        setActivePhotoIndex(0); // Reset gallery index

        // Fetch full fleet for similar cars
        const fleetRes = await fetch(`${API_BASE_URL}/api/vehicles`);
        const fleetData = await fleetRes.json();
        if (fleetRes.ok) {
          setFleet(fleetData);
        }
      } catch (err) {
        setError(err.message || 'Could not load vehicle details.');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicleDetails();
  }, [id]);

  // Gallery Setup: Main image + 3 category specific mock views
  const vehiclePhotos = useMemo(() => {
    if (!car) return [];
    const catImages = MOCK_GALLERY_IMAGES[car.category] || MOCK_GALLERY_IMAGES.default;
    return [car.image, ...catImages];
  }, [car]);

  // Telemetry Performance Setup
  const performanceSpecs = useMemo(() => {
    if (!car) return null;
    return getVehicleSpecs(car.id);
  }, [car]);

  // Filter similar fleet vehicles (matching category/type, excluding current ID)
  const similarVehicles = useMemo(() => {
    if (!car || fleet.length === 0) return [];
    return fleet
      .filter(item => item.id !== car.id && (item.category === car.category || item.type === car.type))
      .slice(0, 3);
  }, [car, fleet]);

  // Calculate rental days based on dates
  const rentalDays = useMemo(() => {
    const start = searchParams.pickupDate;
    const end = searchParams.dropoffDate;
    if (!start || !end) return 3; // default
    const sDate = new Date(start);
    const eDate = new Date(end);
    if (isNaN(sDate.getTime()) || isNaN(eDate.getTime())) {
      return 3;
    }
    const diff = Math.ceil((eDate - sDate) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 3;
  }, [searchParams]);




  const handleExtraToggle = useCallback((name) => {
    setSelectedExtras(prev =>
      prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]
    );
  }, []);

  // Cost Calculations using Centralized Breakdown Calculator
  const pricingBreakdown = useMemo(() => {
    const vehiclePrice = car ? car.price : 0;
    return calculateBookingBreakdown(rentalDays, vehiclePrice, protection, selectedExtras);
  }, [rentalDays, car, protection, selectedExtras]);

  const baseTotal = pricingBreakdown.baseCost;
  const protectionCost = pricingBreakdown.protectionCost;
  const serviceFee = pricingBreakdown.serviceFee;
  const extrasCost = pricingBreakdown.totalExtrasCost;
  const grandTotal = pricingBreakdown.grandTotal;

  const handleBooking = () => {
    if (car.status && car.status !== 'Available') return;
    if (hasMissingParams) {
      setShowValidationWarning(true);
      return;
    }
    setShowValidationWarning(false);
    updateBooking({
      vehicleId: car.id,
      totalPrice: grandTotal,
      days: rentalDays,
      protectionAdded: protection,
      extras: selectedExtras
    });
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center pt-32">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold text-xs mt-4 tracking-wider uppercase">Loading Vehicle Details...</p>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center pt-32">
        <span className="material-symbols-outlined text-red-500 text-5xl">warning</span>
        <p className="text-red-600 font-extrabold text-sm mt-4">{error || 'Vehicle not found.'}</p>
        <button onClick={() => navigate('/search')} className="mt-4 px-5 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs">Return to Fleet</button>
      </div>
    );
  }

  const locationDisplay = searchParams.location || 'Not configured';
  const currentDates = searchParams.pickupDate 
    ? `${formatDateDisplay(searchParams.pickupDate)} to ${formatDateDisplay(searchParams.dropoffDate)}`
    : 'Not configured';

  return (
    <main className="min-h-screen bg-slate-50/50 pt-24 pb-16 px-6 md:px-10 lg:px-12 max-w-7xl mx-auto space-y-8 text-slate-850">
      
      {/* Back navigation */}
      <div className="flex items-center justify-between pb-2 animate-fade-in">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-slate-400 hover:text-slate-700 transition-colors font-bold text-xs cursor-pointer group bg-white px-4 py-2.5 rounded-xl border border-slate-200/60 shadow-[0_1px_2px_rgba(0,0,0,0.015)] active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-sm group-hover:-translate-x-0.5 transition-transform">arrow_back</span>
          Back to Fleet
        </button>
      </div>
      
      {/* 1. Gallery Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main display with expand triggers */}
        <div className="lg:col-span-8 aspect-[16/9] md:h-[380px] rounded-2xl overflow-hidden relative group bg-white shadow-[0_12px_40px_rgba(0,0,0,0.015)]">
          <img 
            loading="lazy"
            className="w-full h-full object-cover transition-all duration-300 group-hover:scale-[1.01]" 
            src={vehiclePhotos[activePhotoIndex]} 
            alt={car.name}
          />
          <button 
            onClick={() => setIsLightboxOpen(true)}
            className="absolute bottom-6 right-6 bg-slate-950/80 backdrop-blur-md hover:bg-slate-900 border border-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-base">fullscreen</span>
            View Gallery
          </button>
        </div>

        {/* Thumbnail Selector Grid */}
        <div className="lg:col-span-4 grid grid-cols-4 lg:grid-cols-1 lg:grid-rows-4 gap-3 lg:h-[380px]">
          {vehiclePhotos.map((url, index) => (
            <button
              key={index}
              onClick={() => setActivePhotoIndex(index)}
              className={`rounded-2xl overflow-hidden transition-all bg-white relative ${
                activePhotoIndex === index 
                  ? 'border-2 border-slate-900 scale-[0.98]' 
                  : 'border-2 border-transparent opacity-60 hover:opacity-100 hover:scale-[0.98]'
              }`}
            >
              <img className="w-full h-full object-cover aspect-video lg:h-full" loading="lazy" src={url} alt={`Detail ${index + 1}`}/>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Content Layout columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
               {/* Left Column: Spec and info */}
        <div className="lg:col-span-8 space-y-7">
          
          {/* Header metadata */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-slate-100 text-slate-800 border border-slate-200/60 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                {car.category}
              </span>
              <span className="bg-slate-105 text-slate-655 border border-slate-200/50 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                {car.type}
              </span>
              {car.badge && (
                <span className="bg-amber-50 text-amber-700 border border-amber-100 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  {car.badge}
                </span>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-950 tracking-tight leading-none pt-1">{car.name}</h1>
            <div className="flex items-center gap-2">
              <div className="flex text-amber-500">
                {[1, 2, 3, 4, 5].map(star => (
                  <span key={star} className="material-symbols-outlined text-[13px]" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                ))}
              </div>
              <span className="text-slate-400 text-[10.5px] font-bold bg-slate-100/60 px-2.5 py-0.5 rounded-full">(5.0 Verified Fleet)</span>
            </div>
          </div>

          {/* Sleek Performance specifications */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Performance Specifications</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
                <span className="material-symbols-outlined text-slate-800 text-lg bg-slate-100 p-2 rounded-lg">speed</span>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Top Velocity</span>
                  <span className="text-xs font-black text-slate-900">{performanceSpecs.speed}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
                <span className="material-symbols-outlined text-slate-800 text-lg bg-slate-100 p-2 rounded-lg">bolt</span>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">0-60 MPH Accel</span>
                  <span className="text-xs font-black text-slate-900">{performanceSpecs.accel}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
                <span className="material-symbols-outlined text-slate-800 text-lg bg-slate-100 p-2 rounded-lg">electric_car</span>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Max Output</span>
                  <span className="text-xs font-black text-slate-900">{performanceSpecs.power}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
                <span className="material-symbols-outlined text-slate-800 text-lg bg-slate-100 p-2 rounded-lg">airline_seat_recline_normal</span>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Passengers</span>
                  <span className="text-xs font-black text-slate-900">{car.specs?.seats || 5} Seats</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
                <span className="material-symbols-outlined text-slate-800 text-lg bg-slate-100 p-2 rounded-lg">luggage</span>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Luggage Limit</span>
                  <span className="text-xs font-black text-slate-900">{car.specs?.luggage || 2} Bags</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
                <span className="material-symbols-outlined text-slate-800 text-lg bg-slate-100 p-2 rounded-lg">settings</span>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Drivetrain</span>
                  <span className="text-xs font-black text-slate-900">{performanceSpecs.drivetrain}</span>
                </div>
              </div>
            </div>
          </div>

          {/* About description */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">About the Vehicle</h3>
            <p className="text-slate-500 leading-relaxed text-xs font-semibold">
              {car.tagline}. Handpicked by Cablo, this fleet vehicle provides an exceptional combination of modern technology, driving ergonomics, and high-performance design. Equipped with custom luxury specifications and features.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {car.features?.map(f => (
                <div key={f} className="flex items-center gap-2.5 p-3 bg-white rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.01)] border border-slate-100/30">
                  <span className="material-symbols-outlined text-emerald-550 text-base" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
                  <span className="text-[11px] font-extrabold text-slate-700">{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic add-ons options checklist */}
          <div className="space-y-3.5 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Add Premium Extras</h3>
            <div className="space-y-2">
              {EXTRAS_OPTIONS.map(option => {
                const isSelected = selectedExtras.includes(option.name);
                return (
                  <div 
                    key={option.name}
                    onClick={() => handleExtraToggle(option.name)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected 
                        ? 'border-slate-900 bg-slate-900/5 shadow-xs' 
                        : 'border-transparent bg-white hover:bg-slate-50/20 shadow-[0_8px_30px_rgba(0,0,0,0.015)]'
                    }`}
                  >
                    <div className="flex gap-3">
                      <span className={`material-symbols-outlined text-lg ${isSelected ? 'text-slate-900' : 'text-slate-400'}`}>
                        {option.name === 'GPS Navigation' ? 'map' : 
                         option.name === 'Child Safety Seat' ? 'baby_changing_station' : 
                         option.name === 'Unlimited Wi-Fi' ? 'wifi' : 
                         option.name === 'Full Fuel Tank' ? 'local_gas_station' : 'emergency'}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{option.name}</p>
                        <p className="text-[10px] text-slate-450 font-semibold mt-0.5">{option.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs font-black text-slate-700">
                        +£{option.price} <span className="text-[10px] text-slate-400 font-normal">{option.type === 'per_day' ? '/day' : 'fixed'}</span>
                      </span>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                        isSelected ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white'
                      }`}>
                        {isSelected && <span className="material-symbols-outlined text-[14px]">done</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Protection Plan */}
          <div className="space-y-3.5 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Rental Protection Plan</h3>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-white gap-4 shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100/50">
              <div className="flex gap-3">
                <span className="material-symbols-outlined text-slate-850 text-xl bg-slate-100 p-2.5 rounded-xl self-start sm:self-center">verified_user</span>
                <div>
                  <p className="text-xs font-extrabold text-slate-800">Premium Comprehensive Protection (+£45)</p>
                  <p className="text-[10px] text-slate-450 font-semibold mt-0.5">Full coverage against theft, collision damages, and key replacement with zero excess liabilities.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer ml-auto sm:ml-0 flex-shrink-0">
                <input 
                  checked={protection} 
                  onChange={(e) => setProtection(e.target.checked)} 
                  className="sr-only peer" 
                  type="checkbox"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-900"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Pricing Board */}
        <aside className="lg:col-span-4 sticky top-28 mt-4 lg:mt-0">
          <div className="bg-white p-5 md:p-6 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.02)] border border-slate-100 space-y-4">
            <div className="flex justify-between items-end pb-4 border-b border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Daily Rate</span>
                <h4 className="text-xl font-black text-slate-900 mt-0.5">£{car.price} <span className="text-xs font-normal text-slate-400">/ day</span></h4>
              </div>
              {(car.status || 'Available') === 'Available' ? (
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[8.5px] font-extrabold rounded uppercase tracking-wider border border-emerald-100">
                  Available
                </span>
              ) : (car.status === 'Rented') ? (
                <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[8.5px] font-extrabold rounded uppercase tracking-wider border border-blue-100">
                  Rented
                </span>
              ) : (
                <span className="px-2.5 py-0.5 bg-slate-100 text-slate-650 text-[8.5px] font-extrabold rounded uppercase tracking-wider border border-slate-200">
                  Maintenance
                </span>
              )}
            </div>

            {/* Travel Metadata - Inline Editor */}
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block text-left">Rental Details</label>
              
              <div className="flex flex-col gap-2.5 p-3 bg-slate-50/80 rounded-xl border border-slate-150">
                {/* 1. Location Selector */}
                <div className="relative space-y-1 text-left" ref={sidebarLocationRef}>
                  <label className="text-[8.5px] font-extrabold text-slate-450 uppercase tracking-wider block">Pickup Location</label>
                  <div className="relative flex items-center bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
                    <span className="material-symbols-outlined text-slate-500 text-base mr-2 flex-shrink-0">location_on</span>
                    <input 
                      type="text" 
                      value={locationSearch}
                      onFocus={() => setShowLocationDropdown(true)}
                      onChange={(e) => {
                        setLocationSearch(e.target.value);
                        updateSearchParams({ location: e.target.value });
                        setShowLocationDropdown(true);
                      }}
                      className="w-full bg-transparent border-none p-0 text-slate-800 placeholder:text-slate-400 focus:ring-0 text-xs font-semibold outline-none"
                      placeholder="Select City or Airport"
                    />
                  </div>
                  
                  {/* Inline Autocomplete Dropdown List */}
                  {showLocationDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-lg shadow-xl border border-slate-150 max-h-[160px] overflow-y-auto z-50 p-2 flex flex-col gap-1.5">
                      {Object.keys(groupedLocations).length > 0 ? (
                        Object.keys(groupedLocations).map((state) => (
                          <div key={state} className="space-y-1">
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest px-2">{state}</span>
                            <div className="space-y-0.5">
                              {groupedLocations[state].map((loc) => (
                                <button
                                  key={loc.id}
                                  type="button"
                                  onClick={() => {
                                    setLocationSearch(loc.city);
                                    updateSearchParams({ location: loc.city });
                                    setShowLocationDropdown(false);
                                  }}
                                  className="w-full text-left px-2 py-1 rounded text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between transition-colors border-none bg-transparent"
                                >
                                  <span className="truncate">{loc.name}</span>
                                  <span className="text-[8px] text-slate-400 bg-slate-100 px-1 rounded font-black">{loc.code}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-[10px] text-slate-400 font-bold text-center py-1">No locations found</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="h-px bg-slate-200/50 w-full"></div>

                {/* 2. Pickup Date */}
                <div className="space-y-1 text-left relative">
                  <label className="text-[8.5px] font-extrabold text-slate-450 uppercase tracking-wider block">Pickup Date</label>
                  <div className="relative flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold h-8.5 select-none hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer">
                    <div className="flex items-center text-slate-800">
                      <span className="material-symbols-outlined text-slate-500 text-base mr-2 flex-shrink-0">calendar_month</span>
                      <span>{formatDateDisplay(searchParams.pickupDate, 'Select Pickup Date')}</span>
                    </div>
                    <input 
                      ref={sidebarPickupRef}
                      type="date"
                      min={getTomorrowDateString}
                      value={searchParams.pickupDate || ''}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                      onFocus={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                      onChange={(e) => {
                        const newPickup = e.target.value;
                        let newDropoff = searchParams.dropoffDate;
                        if (newDropoff && new Date(newDropoff) <= new Date(newPickup)) {
                           const nextDay = new Date(newPickup);
                           nextDay.setDate(nextDay.getDate() + 1);
                           newDropoff = nextDay.toISOString().split('T')[0];
                        }
                        updateSearchParams({
                          pickupDate: newPickup,
                          dropoffDate: newDropoff
                        });
                      }}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                    />
                  </div>
                </div>

                <div className="h-px bg-slate-200/50 w-full"></div>

                {/* 3. Return Date */}
                <div className="space-y-1 text-left relative">
                  <label className="text-[8.5px] font-extrabold text-slate-450 uppercase tracking-wider block">Return Date</label>
                  <div className="relative flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold h-8.5 select-none hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer">
                    <div className="flex items-center text-slate-800">
                      <span className="material-symbols-outlined text-slate-500 text-base mr-2 flex-shrink-0">calendar_month</span>
                      <span>{formatDateDisplay(searchParams.dropoffDate, 'Select Return Date')}</span>
                    </div>
                    <input 
                      ref={sidebarDropoffRef}
                      type="date"
                      min={getMinDropoffDateString}
                      value={searchParams.dropoffDate || ''}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                      onFocus={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                      onChange={(e) => {
                        updateSearchParams({ dropoffDate: e.target.value });
                      }}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Breakdowns */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs font-semibold">
              <div className="flex justify-between text-slate-500">
                <span>Rental Rate ({rentalDays} Days)</span>
                <span className="text-slate-800 font-extrabold">£{baseTotal.toFixed(2)}</span>
              </div>
              
              {protection && (
                <div className="flex justify-between text-slate-500">
                  <span>Premium Protection Plan</span>
                  <span className="text-slate-800 font-extrabold">£{protectionCost.toFixed(2)}</span>
                </div>
              )}
              
              {selectedExtras.map(extName => {
                const match = EXTRAS_OPTIONS.find(o => o.name === extName);
                if (!match) return null;
                const cost = match.type === 'per_day' ? match.price * rentalDays : match.price;
                return (
                  <div key={extName} className="flex justify-between text-slate-500 animate-fade-in">
                    <span>{extName}</span>
                    <span className="text-slate-800 font-extrabold">£{cost.toFixed(2)}</span>
                  </div>
                );
              })}

              <div className="flex justify-between text-slate-500">
                <span>Cablo Service Fees</span>
                <span className="text-slate-800 font-extrabold">£{serviceFee.toFixed(2)}</span>
              </div>
              
              <div className="pt-3 border-t border-slate-150 flex justify-between items-end gap-2 mt-1">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Rental Price</p>
                  <p className="text-2xl font-black text-slate-950 mt-0.5">£{grandTotal.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {showValidationWarning && hasMissingParams && (
              <div className="px-3 py-2 bg-red-50 border border-red-100 rounded-xl text-[10px] font-bold text-red-700 flex items-center gap-1.5 text-left animate-fade-in">
                <span className="material-symbols-outlined text-sm">warning</span>
                Please select location & dates in the sidebar.
              </div>
            )}

            {car.status && car.status !== 'Available' ? (
              <button 
                disabled
                className="w-full py-3 rounded-xl font-extrabold text-xs bg-slate-100 text-slate-400 cursor-not-allowed border-none flex items-center justify-center gap-1.5"
              >
                Currently Unavailable ({car.status})
              </button>
            ) : (
              <button 
                onClick={handleBooking}
                className={`w-full py-3 rounded-xl font-extrabold text-xs transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-1.5 cursor-pointer border-none ${
                  hasMissingParams 
                    ? 'bg-slate-105 text-slate-400 hover:bg-slate-150' 
                    : 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-100'
                }`}
              >
                Reserve &amp; Continue
                <span className="material-symbols-outlined text-[14px]">
                  arrow_forward
                </span>
              </button>
            )}
            <p className="text-center text-[10px] text-slate-450 font-semibold leading-relaxed">Free cancellation with full refund up to 24 hours prior to checkout initiation.</p>
          </div>
        </aside>
      </div>

      {/* 3. Similar Fleet suggestions */}
      {similarVehicles.length > 0 && (
        <section className="space-y-4 pt-8 border-t border-slate-150">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Suggested Alternatives</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarVehicles.map(item => (
              <div 
                key={item.id} 
                onClick={() => {
                  setCar(item);
                  navigate(`/vehicle/${item.id}`);
                }}
                className="group bg-white rounded-2xl overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.015)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.03)] transition-all cursor-pointer flex flex-col border border-slate-100/55"
              >
                <div className="aspect-video overflow-hidden bg-slate-50">
                  <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" src={item.image} alt={item.name}/>
                </div>
                <div className="p-4 flex flex-col justify-between flex-grow">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 leading-tight group-hover:text-slate-700 transition-colors">{item.name}</h4>
                    <p className="text-slate-400 text-[10px] font-semibold mt-1">{item.tagline || 'Executive premium standard.'}</p>
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100">
                    <span className="text-xs font-black text-slate-900">£{item.price} <span className="text-[9px] text-slate-450 font-normal">/day</span></span>
                    <span className="material-symbols-outlined text-slate-400 text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-6 animate-fade-in select-none">
          {/* Header toolbar */}
          <div className="flex items-center justify-between text-white">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{car.name} — Angle {activePhotoIndex + 1} of {vehiclePhotos.length}</span>
            <button 
              onClick={() => setIsLightboxOpen(false)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-white text-base">close</span>
            </button>
          </div>

          {/* Large image area */}
          <div className="relative flex items-center justify-center max-w-5xl mx-auto flex-grow w-full py-4">
            <button 
              onClick={() => setActivePhotoIndex(prev => (prev === 0 ? vehiclePhotos.length - 1 : prev - 1))}
              className="absolute left-0 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer text-white"
            >
              <span className="material-symbols-outlined text-base">arrow_back_ios_new</span>
            </button>
            
            <img 
              className="max-h-[70vh] max-w-[85vw] object-contain rounded-2xl shadow-2xl animate-scale-up" 
              src={vehiclePhotos[activePhotoIndex]} 
              alt={car.name}
            />

            <button 
              onClick={() => setActivePhotoIndex(prev => (prev === vehiclePhotos.length - 1 ? 0 : prev + 1))}
              className="absolute right-0 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer text-white"
            >
              <span className="material-symbols-outlined text-base">arrow_forward_ios</span>
            </button>
          </div>

          {/* Footer thumbnails */}
          <div className="flex items-center justify-center gap-3 overflow-x-auto py-2">
            {vehiclePhotos.map((url, index) => (
              <button
                key={index}
                onClick={() => setActivePhotoIndex(index)}
                className={`w-16 h-10 rounded-lg overflow-hidden border transition-all ${
                  activePhotoIndex === index 
                    ? 'border-slate-900 ring-2 ring-slate-900/20 scale-[0.98]' 
                    : 'border-white/10 opacity-60 hover:opacity-100 hover:scale-[0.98]'
                }`}
              >
                <img className="w-full h-full object-cover" src={url} alt={`Thumb ${index + 1}`}/>
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

export default VehicleDetails;
