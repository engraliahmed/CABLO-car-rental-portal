import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { USA_LOCATIONS } from '../data/locationsData';

const testimonials = [
  {
    quote: "Cablo is fantastic! The SUV was exceptionally clean, the handover process was instant, and the app digital key worked perfectly. Highly recommend!",
    author: "Julian Vance",
    role: "Regular Traveler",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
  },
  {
    quote: "The customer service was excellent. Booking was easy, and being able to access the car via my phone saved me a lot of time.",
    author: "Elena Rossi",
    role: "Business Consultant",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop"
  },
  {
    quote: "We rented an electric sedan for our weekend getaway. The car was in pristine condition, and charging was seamlessly integrated. Outstanding service!",
    author: "Marcus Chen",
    role: "Tech Entrepreneur",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop"
  },
  {
    quote: "Corporate rentals with Cablo have saved our company thousands. The invoicing is consolidated, and the priority support is top-notch.",
    author: "Sophia Laurent",
    role: "Operations Director",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop"
  }
];

const featuredOffers = [
  {
    id: 1,
    name: "Tesla Model Y Dual Motor",
    category: "Electric SUV",
    image: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=600&auto=format&fit=crop",
    price: 89,
    originalPrice: 110,
    badge: "20% OFF Weekend Special",
    rating: 5,
    popular: true,
    specs: [
      { icon: "bolt", value: "326 mi Range" },
      { icon: "settings", value: "Automatic" },
      { icon: "group", value: "5 Seats" },
      { icon: "ev_station", value: "Supercharger" }
    ],
    highlights: ["Free Tesla Supercharging", "Full Autopilot Suite", "Contactless App Unlock"]
  },
  {
    id: 2,
    name: "Audi A4 S-Line Edition",
    category: "Executive Sedan",
    image: "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?q=80&w=600&auto=format&fit=crop",
    price: 75,
    originalPrice: 95,
    badge: "Business Day Promo",
    rating: 5,
    popular: false,
    specs: [
      { icon: "local_gas_station", value: "42 mpg Petrol" },
      { icon: "settings", value: "Automatic" },
      { icon: "group", value: "5 Seats" },
      { icon: "cyclone", value: "Quattro AWD" }
    ],
    highlights: ["Virtual Cockpit Plus", "Premium Leather Seats", "Sanitized Interior"]
  },
  {
    id: 3,
    name: "Range Rover Sport HSE",
    category: "Luxury SUV",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop",
    price: 149,
    originalPrice: 180,
    badge: "Summer Adventure Deal",
    rating: 5,
    popular: false,
    specs: [
      { icon: "local_gas_station", value: "28 mpg Diesel" },
      { icon: "settings", value: "Automatic" },
      { icon: "group", value: "7 Seats" },
      { icon: "explore", value: "All-Terrain 4WD" }
    ],
    highlights: ["Panoramic Glass Roof", "Meridian Surround Sound", "Adaptive Air Suspension"]
  }
];


const faqs = [
  {
    question: "What is the cancellation policy?",
    answer: "Cablo offers free cancellations up to 24 hours before your scheduled pickup time. Cancellations made within 24 hours of pickup may be subject to a minor administrative fee."
  },
  {
    question: "Is a security deposit required?",
    answer: "Yes, a temporary security deposit is held on your credit or debit card when you pick up the vehicle. This hold is fully released immediately once the vehicle is returned in its original condition."
  },
  {
    question: "What are the age requirements for renting?",
    answer: "The primary driver must be at least 21 years old. Drivers between 21 and 25 years old may be subject to a young driver surcharge depending on the vehicle category."
  },
  {
    question: "How does the contactless digital key work?",
    answer: "Once your reservation is verified in the Cablo app, you can locate your car and unlock it directly using your phone. The digital key activates the engine, letting you start your journey immediately."
  },
  {
    question: "Are there any hidden fees or charges?",
    answer: "No, Cablo operates on a zero hidden fees policy. The price you see on the checkout page includes standard insurance, roadside assistance, and taxes."
  }
];

function LandingPage() {
  const navigate = useNavigate();
  const { searchParams, updateSearchParams, triggerToast } = useRent();
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [validationError, setValidationError] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);

  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [locationSearch, setLocationSearch] = useState(searchParams.location || '');
  const [dropdownAlign, setDropdownAlign] = useState('down');
  const dropdownRef = useRef(null);

  // Sync search input with searchParams when it shifts
  useEffect(() => {
    setLocationSearch(searchParams.location || '');
  }, [searchParams.location]);

  // Update alignment dynamically depending on space below the input
  useEffect(() => {
    if (showLocationDropdown && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 300) {
        setDropdownAlign('up');
      } else {
        setDropdownAlign('down');
      }
    }
  }, [showLocationDropdown, locationSearch]);

  // Click outside listener for the dropdown autocomplete
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowLocationDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Filter locations by input search
  const filteredLocations = React.useMemo(() => {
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
  const groupedLocations = React.useMemo(() => {
    const groups = {};
    filteredLocations.forEach(loc => {
      if (!groups[loc.state]) {
        groups[loc.state] = [];
      }
      groups[loc.state].push(loc);
    });
    return groups;
  }, [filteredLocations]);

  // Helper date boundary strings — memoized to avoid recreating Date objects every render
  const tomorrowDateString = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }, []);

  const minDropoffDateString = useMemo(() => {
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

  // Auto-scroll testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handlePrevTestimonial = useCallback(() => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, []);

  const handleNextTestimonial = useCallback(() => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  }, []);

  const handleSearch = useCallback(() => {
    if (!searchParams.location || !searchParams.location.trim()) {
      setValidationError('Please select a pickup location.');
      return;
    }
    
    const isValidLocation = USA_LOCATIONS.some(
      loc => loc.city.toLowerCase() === searchParams.location.toLowerCase() || 
             loc.name.toLowerCase() === searchParams.location.toLowerCase()
    );
    if (!isValidLocation) {
      setValidationError('Please select a valid location from the dropdown options.');
      return;
    }

    if (!searchParams.pickupDate || !searchParams.pickupDate.trim()) {
      setValidationError('Please select a pickup date.');
      return;
    }
    if (!searchParams.dropoffDate || !searchParams.dropoffDate.trim()) {
      setValidationError('Please select a return date.');
      return;
    }

    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const pickup = new Date(searchParams.pickupDate);
    if (pickup < tomorrow) {
      setValidationError('Pickup date must be tomorrow or later.');
      return;
    }

    const dropoff = new Date(searchParams.dropoffDate);
    if (dropoff <= pickup) {
      setValidationError('Return date must be after pickup date.');
      return;
    }

    setValidationError('');
    navigate('/search');
  }, [searchParams, navigate]);

  const handleInputChange = useCallback((field, val) => {
    updateSearchParams({ [field]: val });
    setValidationError('');
  }, [updateSearchParams]);

  return (
    <main className="bg-white text-slate-800">
      {/* 1. Full-Screen Hero Section */}
      <section className="relative h-screen w-full flex flex-col justify-between overflow-visible">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img 
            alt="Luxury Car" 
            className="w-full h-full object-cover object-center grayscale contrast-[1.05] opacity-60" 
            src="https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=2070&auto=format&fit=crop"
          />
          {/* Darker overlay for extreme text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/70 to-slate-950"></div>
        </div>
        
        {/* Invisible header spacing */}
        <div className="h-20 md:h-24 flex-shrink-0"></div>
        
        {/* Hero Text */}
        <div className="relative z-10 w-full px-8 md:px-12 lg:px-16 max-w-7xl mx-auto text-center flex-grow flex flex-col justify-center pb-6">
          <span className="inline-block text-blue-400 font-bold tracking-[0.3em] uppercase mb-4 text-xs">Premium Car Rentals</span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-none mb-6 text-white max-w-4xl mx-auto drop-shadow-md">
            Rent a Car on Your Terms
          </h1>
          <p className="text-base md:text-lg text-slate-300 leading-relaxed mb-8 max-w-xl mx-auto">
            Simple, reliable, and comfortable car rentals for your next trip. Find the perfect ride from our clean, well-maintained fleet.
          </p>
        </div>
        
        {/* 2. Compact Search Bar contained inside the h-screen container at the bottom */}
        <div className="relative z-20 w-full max-w-4xl mx-auto px-8 md:px-12 pb-6 md:pb-8 flex-shrink-0">
          <div className="bg-white p-3.5 rounded-2xl shadow-2xl border border-slate-100/80 flex flex-col gap-3">
            {validationError && (
              <div className="px-3 py-1.5 bg-red-50 border border-red-100 rounded-lg text-[11px] font-bold text-red-655 flex items-center gap-1.5 self-start w-full">
                <span className="material-symbols-outlined text-[14px]">warning</span>
                {validationError}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Pickup Location Autocomplete */}
              <div 
                ref={dropdownRef}
                className={`relative px-4 py-2 bg-slate-50 hover:bg-slate-100/50 rounded-xl border transition-colors flex flex-col justify-center ${
                  validationError && (!searchParams.location || !searchParams.location.trim()) ? 'border-red-200 bg-red-50/20' : 'border-slate-100'
                }`}
              >
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Pickup Location</label>
                <input 
                  className="w-full bg-transparent border-none p-0 text-slate-800 placeholder:text-slate-400 focus:ring-0 text-sm font-semibold outline-none" 
                  placeholder="Select City or Airport" 
                  type="text"
                  value={locationSearch}
                  onFocus={() => setShowLocationDropdown(true)}
                  onChange={(e) => {
                    setLocationSearch(e.target.value);
                    handleInputChange('location', e.target.value);
                    setShowLocationDropdown(true);
                  }}
                />
                
                {/* Autocomplete Dropdown List */}
                {showLocationDropdown && (
                  <div className={`absolute left-0 right-0 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-100 max-h-[280px] overflow-y-auto z-50 p-3 flex flex-col gap-3 animate-fade-in ${dropdownAlign === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
                    {Object.keys(groupedLocations).length > 0 ? (
                      Object.keys(groupedLocations).map((state) => (
                        <div key={state} className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2.5">{state}</span>
                          <div className="space-y-0.5">
                            {groupedLocations[state].map((loc) => (
                              <button
                                key={loc.id}
                                type="button"
                                onClick={() => {
                                  handleInputChange('location', loc.city);
                                  setLocationSearch(loc.city);
                                  setShowLocationDropdown(false);
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between transition-colors border-none bg-transparent"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="material-symbols-outlined text-slate-400 text-sm">
                                    {loc.type === 'Airport' ? 'flight' : 'location_on'}
                                  </span>
                                  <span>{loc.name}</span>
                                </div>
                                <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">{loc.code}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 font-bold text-center py-4">No major USA locations found</p>
                    )}
                  </div>
                )}
              </div>

              {/* Pickup Date Picker */}
              <div className={`relative px-4 py-2 bg-slate-50 hover:bg-slate-100/50 rounded-xl border transition-colors flex flex-col justify-center cursor-pointer ${
                validationError && !searchParams.pickupDate?.trim() ? 'border-red-200 bg-red-50/20' : 'border-slate-100'
              }`}>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Pickup Date</label>
                <div className="flex items-center justify-between text-slate-800 text-sm font-semibold h-5">
                  <span>{formatDateDisplay(searchParams.pickupDate, 'Select Pickup Date')}</span>
                  <span className="material-symbols-outlined text-slate-400 text-sm">calendar_month</span>
                </div>
                <input 
                  type="date"
                  min={tomorrowDateString}
                  value={searchParams.pickupDate || ''}
                  onChange={(e) => {
                    const newPickup = e.target.value;
                    let newDropoff = searchParams.dropoffDate;
                    if (newDropoff && new Date(newDropoff) <= new Date(newPickup)) {
                      const nextDay = new Date(newPickup);
                      nextDay.setDate(nextDay.getDate() + 1);
                      newDropoff = nextDay.toISOString().split('T')[0];
                    }
                    handleInputChange('pickupDate', newPickup);
                    if (newDropoff !== searchParams.dropoffDate) {
                      handleInputChange('dropoffDate', newDropoff);
                    }
                  }}
                  onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                  onFocus={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
              </div>

              {/* Return Date Picker */}
              <div className={`relative px-4 py-2 bg-slate-50 hover:bg-slate-100/50 rounded-xl border transition-colors flex flex-col justify-center cursor-pointer ${
                validationError && !searchParams.dropoffDate?.trim() ? 'border-red-200 bg-red-50/20' : 'border-slate-100'
              }`}>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Return Date</label>
                <div className="flex items-center justify-between text-slate-800 text-sm font-semibold h-5">
                  <span>{formatDateDisplay(searchParams.dropoffDate, 'Select Return Date')}</span>
                  <span className="material-symbols-outlined text-slate-400 text-sm">calendar_month</span>
                </div>
                <input 
                  type="date"
                  min={minDropoffDateString}
                  value={searchParams.dropoffDate || ''}
                  onChange={(e) => handleInputChange('dropoffDate', e.target.value)}
                  onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                  onFocus={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
              </div>
            </div>
            <button 
              onClick={handleSearch}
              className="w-full bg-slate-900 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-slate-800 hover:shadow-lg transition-all text-sm tracking-wide active:scale-[0.98] cursor-pointer"
            >
              Search Available Cars
            </button>
          </div>
        </div>
      </section>

      {/* 2. Fleet Categories */}
      <section className="py-20 px-8 md:px-12 lg:px-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold uppercase tracking-widest text-xs md:text-sm bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100/50 inline-block">Our Fleet</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mt-4">Vehicle Categories</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-sm md:text-base font-medium mt-4 leading-relaxed">
              Experience the pinnacle of luxury, performance, and versatility. Choose from our hand-picked vehicle tiers tailored to your exact taste.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Category 1: Sedan */}
            <div className="group border border-slate-100 rounded-2xl bg-white shadow-sm hover:shadow-xl hover:border-slate-200 transition-all duration-300 overflow-hidden flex flex-col">
              <div className="h-[150px] overflow-hidden bg-slate-50 relative">
                <div className="absolute top-3 left-3 z-10">
                  <span className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded">Executive Class</span>
                </div>
                <img 
                  alt="Sedan Category" 
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=600&auto=format&fit=crop"
                />
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-blue-600 font-bold uppercase tracking-widest text-xs block mb-1.5">Category 01</span>
                  <h3 className="text-xl font-bold text-slate-850 mb-2">Executive Sedans</h3>
                  <p className="text-slate-655 text-sm leading-relaxed mb-4">Comfortable and quiet sedans featuring premium leather seats and modern navigation. Ideal for business trips or general travel.</p>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-3 text-xs font-bold text-slate-500 border-t border-slate-50 pt-3.5">
                    <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-slate-505">airline_seat_recline_extra</span> 5 Seats</span>
                    <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-slate-505">luggage</span> 2 Bags</span>
                  </div>
                  <button 
                    onClick={() => navigate('/search')}
                    className="w-full text-center py-2.5 bg-slate-50 hover:bg-slate-900 hover:text-white rounded-xl text-xs md:text-sm font-bold text-slate-700 transition-all cursor-pointer border border-slate-100 hover:border-slate-900"
                  >
                    Select Sedan
                  </button>
                </div>
              </div>
            </div>
            
            {/* Category 2: SUV */}
            <div className="group border border-slate-100 rounded-2xl bg-white shadow-sm hover:shadow-xl hover:border-slate-200 transition-all duration-300 overflow-hidden flex flex-col">
              <div className="h-[150px] overflow-hidden bg-slate-50 relative">
                <div className="absolute top-3 left-3 z-10">
                  <span className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded">Luxury Suite</span>
                </div>
                <img 
                  alt="SUV Category" 
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  src="https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=600&auto=format&fit=crop"
                />
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-blue-600 font-bold uppercase tracking-widest text-xs block mb-1.5">Category 02</span>
                  <h3 className="text-xl font-bold text-slate-850 mb-2">Adventure SUVs</h3>
                  <p className="text-slate-655 text-sm leading-relaxed mb-4">Spacious and powerful all-wheel-drive vehicles. Perfect for family road trips, outdoor recreation, and extra luggage space.</p>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-3 text-xs font-bold text-slate-500 border-t border-slate-50 pt-3.5">
                    <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-slate-505">airline_seat_recline_extra</span> 7 Seats</span>
                    <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-slate-505">luggage</span> 4 Bags</span>
                  </div>
                  <button 
                    onClick={() => navigate('/search')}
                    className="w-full text-center py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer border border-slate-900"
                  >
                    Select SUV
                  </button>
                </div>
              </div>
            </div>
            
            {/* Category 3: Electric */}
            <div className="group border border-slate-100 rounded-2xl bg-white shadow-sm hover:shadow-xl hover:border-slate-200 transition-all duration-300 overflow-hidden flex flex-col">
              <div className="h-[150px] overflow-hidden bg-slate-50 relative">
                <div className="absolute top-3 left-3 z-10">
                  <span className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded">Eco-Luxury</span>
                </div>
                <img 
                  alt="Electric Category" 
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  src="https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=600&auto=format&fit=crop"
                />
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-blue-600 font-bold uppercase tracking-widest text-xs block mb-1.5">Category 03</span>
                  <h3 className="text-xl font-bold text-slate-850 mb-2">Electric Cars</h3>
                  <p className="text-slate-655 text-sm leading-relaxed mb-4">Modern electric cars with zero emissions, long driving range, and convenient access to supercharging networks.</p>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-3 text-xs font-bold text-slate-500 border-t border-slate-100 pt-3.5">
                    <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-slate-505">bolt</span> Long Range</span>
                    <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-slate-505">ev_station</span> Tesla Network</span>
                  </div>
                  <button 
                    onClick={() => navigate('/search')}
                    className="w-full text-center py-2.5 bg-slate-50 hover:bg-slate-900 hover:text-white rounded-xl text-xs md:text-sm font-bold text-slate-700 transition-all cursor-pointer border border-slate-100 hover:border-slate-900"
                  >
                    Select Electric
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Promotional / Featured Offers Section */}
      <section className="py-20 px-8 md:px-12 lg:px-16 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-t border-b border-slate-100 relative overflow-hidden">
        {/* Subtle Decorative Background Blobs */}
        <div className="absolute top-1/4 left-0 w-72 h-72 bg-blue-50/50 rounded-full blur-3xl -translate-x-1/2 -z-10 pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-rose-50/30 rounded-full blur-3xl translate-x-1/2 -z-10 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 relative">
            <span className="text-blue-600 font-bold uppercase tracking-widest text-xs md:text-sm bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100/50">Special Deals</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mt-4">Exclusive Promotional Offers</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-sm md:text-base font-medium mt-4 leading-relaxed">
              Supercharge your savings with our handpicked daily deals. Premium rides with unmatched discounts, fully sanitized and ready for pickup.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {featuredOffers.map((offer) => {
              const savings = offer.originalPrice - offer.price;
              const discountPercent = Math.round((savings / offer.originalPrice) * 100);

              return (
                <div 
                  key={offer.id} 
                  className={`group bg-white rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                    offer.popular 
                      ? 'border-2 border-blue-600 shadow-xl shadow-blue-100/70 md:scale-[1.03] relative z-10' 
                      : 'border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1'
                  }`}
                >
                  {/* Vehicle Image & Badges */}
                  <div className="relative overflow-hidden bg-slate-50 h-[210px]">
                    {/* Left Discount Badge */}
                    <div className="absolute top-4 left-4 z-10">
                      <span className="bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-md flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">local_fire_department</span>
                        {offer.badge}
                      </span>
                    </div>

                    {/* Right Bestseller or Rating Badge */}
                    {offer.popular ? (
                      <div className="absolute top-4 right-4 z-10 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-full shadow-md animate-pulse flex items-center gap-1">
                        <span className="material-symbols-outlined text-[10px] fill-current">bolt</span>
                        Most Popular
                      </div>
                    ) : (
                      <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-[10px] font-black text-slate-800 shadow-sm border border-slate-100/30">
                        <span className="material-symbols-outlined text-[11px] text-yellow-500 fill-current" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span>{offer.rating}.0</span>
                      </div>
                    )}

                    <img 
                      src={offer.image} 
                      alt={offer.name} 
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 md:p-8 flex-grow flex flex-col justify-between">
                    <div>
                      {/* Category & Tags */}
                      <span className="text-blue-600 font-bold uppercase tracking-widest text-xs block mb-2">{offer.category}</span>
                      
                      {/* Name */}
                      <h3 className="text-xl font-bold text-slate-850 mb-3 group-hover:text-blue-600 transition-colors">{offer.name}</h3>

                      {/* Savings Pill */}
                      <div className="flex items-center gap-2 mb-4">
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg flex items-center gap-1 border border-emerald-100/50">
                          <span className="material-symbols-outlined text-[11px] font-bold">trending_down</span>
                          Save £{savings}/day ({discountPercent}% Off)
                        </span>
                      </div>

                      {/* Specs Grid */}
                      <div className="grid grid-cols-2 gap-2 mb-4 bg-slate-50/70 p-3 rounded-2xl border border-slate-100/50">
                        {offer.specs.map((spec, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                            <span className="material-symbols-outlined text-slate-400 text-sm">{spec.icon}</span>
                            <span>{spec.value}</span>
                          </div>
                        ))}
                      </div>

                      {/* Highlights Bullet Checklist */}
                      <div className="space-y-2 mb-6 border-t border-slate-50 pt-4">
                        {offer.highlights.map((highlight, index) => (
                          <div key={index} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                            <span className="material-symbols-outlined text-emerald-500 text-[16px] font-black">check_circle</span>
                            <span>{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer Section with Pricing & Booking Button */}
                    <div className="pt-4 border-t border-slate-50">
                      <div className="flex items-end justify-between mb-4">
                        <div>
                          <span className="text-xs text-slate-400 line-through block">£{offer.originalPrice}/day</span>
                          <p className="text-2xl font-black text-slate-900 tracking-tight">
                            £{offer.price} <span className="text-xs font-normal text-slate-500">/day</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Instant Booking</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => navigate('/search')}
                        className={`w-full font-bold py-3 px-5 rounded-2xl transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 group/btn ${
                          offer.popular 
                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200/50' 
                            : 'bg-slate-900 hover:bg-blue-600 text-white shadow-sm'
                        }`}
                      >
                        <span>Book Deal Now</span>
                        <span className="material-symbols-outlined text-[15px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      {/* 4. How It Works */}
      <section className="py-20 px-8 md:px-12 lg:px-16 bg-slate-950 text-white relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-blue-400 font-bold uppercase tracking-widest text-xs md:text-sm bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-full inline-block">Simple Process</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-white mt-4">How It Works</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base font-medium mt-4 leading-relaxed">
              Get behind the wheel in three simple steps. No long lines, no complicated contracts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative p-8 md:p-10 bg-slate-900/60 border border-slate-800/80 rounded-3xl hover:border-blue-500/30 transition-all duration-300">
              <span className="text-5xl font-black text-blue-500/20 block mb-4">01</span>
              <h3 className="font-bold text-lg md:text-xl mb-3 text-white">Select Your Vehicle</h3>
              <p className="text-slate-300 text-sm leading-relaxed">Browse our clean, modern fleet of sedans, electric cars, and spacious SUVs to find the perfect match.</p>
            </div>
            <div className="relative p-8 md:p-10 bg-slate-900/60 border border-slate-800/80 rounded-3xl hover:border-blue-500/30 transition-all duration-300">
              <span className="text-5xl font-black text-blue-500/20 block mb-4">02</span>
              <h3 className="font-bold text-lg md:text-xl mb-3 text-white">Enter Timeline &amp; Checkout</h3>
              <p className="text-slate-300 text-sm leading-relaxed">Choose your pickup dates, add optional premium coverage, and enter your details securely.</p>
            </div>
            <div className="relative p-8 md:p-10 bg-slate-900/60 border border-slate-800/80 rounded-3xl hover:border-blue-500/30 transition-all duration-300">
              <span className="text-5xl font-black text-blue-500/20 block mb-4">03</span>
              <h3 className="font-bold text-lg md:text-xl mb-3 text-white">Pick Up &amp; Go</h3>
              <p className="text-slate-300 text-sm leading-relaxed">Head to your selected location, collect the keys (or use contactless digital key), and hit the road.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="py-20 px-8 md:px-12 lg:px-16 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold uppercase tracking-widest text-xs md:text-sm bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100/50 inline-block">Our Advantages</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mt-4">Why Rent with Cablo?</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-sm md:text-base font-medium mt-4 leading-relaxed">
              We provide a transparent, hassle-free rental experience built around your convenience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Zero Hidden Charges */}
            <div className="p-8 md:p-10 rounded-3xl bg-slate-50/60 border border-slate-100/85 text-center hover:shadow-xl hover:bg-white transition-all duration-300">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-3xl">receipt_long</span>
              </div>
              <h3 className="font-black text-slate-850 text-lg mb-2">Zero Hidden Charges</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Upfront pricing with absolutely no hidden fees. What you see is exactly what you pay.</p>
            </div>
            
            {/* Card 2: 24/7 Roadside Assistance */}
            <div className="p-8 md:p-10 rounded-3xl bg-slate-50/60 border border-slate-100/85 text-center hover:shadow-xl hover:bg-white transition-all duration-300">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-3xl">car_repair</span>
              </div>
              <h3 className="font-black text-slate-850 text-lg mb-2">24/7 Assistance</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Safety and roadside support is available round-the-clock, wherever your journey takes you.</p>
            </div>
            
            {/* Card 3: Flexible Cancellations */}
            <div className="p-8 md:p-10 rounded-3xl bg-slate-50/60 border border-slate-100/85 text-center hover:shadow-xl hover:bg-white transition-all duration-300">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-3xl">edit_calendar</span>
              </div>
              <h3 className="font-black text-slate-850 text-lg mb-2">Flexible Cancellations</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Enjoy the flexibility of plan changes with free cancellation up to 24 hours prior.</p>
            </div>
            
            {/* Card 4: Clean & Sanitized Rides */}
            <div className="p-8 md:p-10 rounded-3xl bg-slate-50/60 border border-slate-100/85 text-center hover:shadow-xl hover:bg-white transition-all duration-300">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-3xl">clean_hands</span>
              </div>
              <h3 className="font-black text-slate-850 text-lg mb-2">Clean &amp; Sanitized</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Rigorous high-maintenance cleaning and sanitization for pristine, safe vehicles.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* 6. Testimonials Slider */}
      <section className="py-20 px-8 md:px-12 lg:px-16 bg-slate-50 border-t border-slate-100 relative overflow-hidden">
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold uppercase tracking-widest text-xs md:text-sm bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100/50 inline-block">Client Reviews</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mt-4">What Our Customers Say</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-sm md:text-base font-medium mt-4 leading-relaxed">
              Hear from our satisfied travelers who experienced the Cablo difference on their journeys.
            </p>
          </div>
          
          <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-10 shadow-lg relative min-h-[260px] flex flex-col justify-between transition-all duration-500">
            <div>
              <div className="flex justify-between items-center mb-5">
                <span className="material-symbols-outlined text-4xl text-slate-200 block">format_quote</span>
                <div className="flex gap-0.5">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-amber-400 text-base fill-current">star</span>
                  ))}
                </div>
              </div>
              
              <p className="text-lg md:text-xl font-medium text-slate-700 italic leading-relaxed mb-6">
                "{testimonials[currentTestimonial].quote}"
              </p>
            </div>
            
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2 flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 flex-shrink-0">
                  <img 
                    alt={testimonials[currentTestimonial].author} 
                    className="w-full h-full object-cover" 
                    src={testimonials[currentTestimonial].avatar}
                  />
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">{testimonials[currentTestimonial].author}</h5>
                  <p className="text-xs text-slate-400 font-semibold">{testimonials[currentTestimonial].role}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={handlePrevTestimonial}
                  className="w-10 h-10 rounded-full border border-slate-200 hover:border-slate-800 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center text-slate-600 active:scale-95 cursor-pointer"
                  aria-label="Previous review"
                >
                  <span className="material-symbols-outlined text-base">west</span>
                </button>
                <button 
                  onClick={handleNextTestimonial}
                  className="w-10 h-10 rounded-full border border-slate-200 hover:border-slate-800 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center text-slate-600 active:scale-95 cursor-pointer"
                  aria-label="Next review"
                >
                  <span className="material-symbols-outlined text-base">east</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center items-center gap-2 mt-6">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentTestimonial(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentTestimonial === index ? 'w-6 bg-slate-800' : 'w-1.5 bg-slate-300'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Accordion FAQ Section */}
      <section className="py-20 px-8 md:px-12 lg:px-16 bg-slate-50 border-t border-b border-slate-100">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold uppercase tracking-widest text-xs md:text-sm bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100/50 inline-block">Common Questions</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mt-4">Frequently Asked Questions</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-sm md:text-base font-medium mt-4 leading-relaxed">
              Find answers to the most common questions about our premium vehicle services, digital keys, and rentals.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div 
                  key={index} 
                  className="bg-white border border-slate-100 rounded-2xl overflow-hidden transition-all duration-300 shadow-xs"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full flex justify-between items-center p-5 md:p-6 text-left font-bold text-slate-800 hover:bg-slate-50/80 transition-colors gap-4"
                  >
                    <span className="text-sm md:text-base">{faq.question}</span>
                    <span className={`material-symbols-outlined transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                    }`}>
                      expand_more
                    </span>
                  </button>
                  <div 
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      isOpen ? 'max-h-[500px] border-t border-slate-50 p-5 md:p-6 bg-slate-50/20' : 'max-h-0'
                    }`}
                  >
                    <p className="text-xs md:text-sm text-slate-650 leading-relaxed font-medium">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      
      {/* 8. Premium App CTA */}
      <section className="py-16 px-8 md:px-12 lg:px-16 bg-white border-t border-slate-100 relative overflow-hidden">
        {/* Subtle Neutral Decorative Background Glows */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-slate-100 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto bg-black rounded-[2rem] py-8 px-6 md:py-8 md:px-10 text-white overflow-hidden relative shadow-2xl border border-slate-900">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 relative z-10">
            {/* CTA copy & Official Buttons */}
            <div className="lg:col-span-7 space-y-4">
              <span className="bg-slate-800 text-slate-300 border border-slate-700 font-bold uppercase tracking-widest text-[10px] px-3 py-1.5 rounded-full inline-block">
                Cablo Mobile Experience
              </span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-white">
                Your Rental Keys,<br/><span className="text-slate-400">In Your Pocket.</span>
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed max-w-lg">
                Download the Cablo app to unlock contactless entry, start your vehicle instantly via digital key, view live battery or fuel metrics, and contact priority support. Experience rental independence at its finest.
              </p>
              
              {/* Premium Official badges */}
              <div className="flex flex-wrap gap-3 pt-2">
                {/* Apple Store Button */}
                <button 
                  onClick={() => triggerToast('Cablo iOS App will be available on the App Store soon!', 'info')} 
                  className="flex items-center gap-2.5 bg-slate-900 hover:bg-slate-850 text-white px-4 py-2 rounded-xl transition-all border border-slate-800 shadow-md active:scale-95 cursor-pointer"
                >
                  <svg className="w-5 h-5 fill-current text-white flex-shrink-0" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.21.67-2.93 1.49-.62.69-1.16 1.84-1.01 2.96 1.12.09 2.27-.58 2.95-1.39z"/>
                  </svg>
                  <div className="text-left">
                    <p className="text-[9px] uppercase font-bold text-slate-500 leading-none">Download on the</p>
                    <p className="text-sm font-bold leading-tight">App Store</p>
                  </div>
                </button>
                
                {/* Google Play Button */}
                <button 
                  onClick={() => triggerToast('Cablo Android App will be available on Google Play soon!', 'info')} 
                  className="flex items-center gap-2.5 bg-slate-900 hover:bg-slate-850 text-white px-4 py-2 rounded-xl transition-all border border-slate-800 shadow-md active:scale-95 cursor-pointer"
                >
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 466 511.98" fill="none">
                    <path fill="#EA4335" d="M199.9 237.8 1.4 470.17c7.22 24.57 30.16 41.81 55.8 41.81 11.16 0 20.93-2.79 29.3-8.37l244.16-139.46L199.9 237.8z"/>
                    <path fill="#FBBC04" d="m433.91 205.1-104.65-60-111.61 110.22 113.01 108.83 104.64-58.6c18.14-9.77 30.7-29.3 30.7-50.23-1.4-20.93-13.95-40.46-32.09-50.22z"/>
                    <path fill="#34A853" d="M199.42 273.45 329.27 145.1 87.9 8.37C79.53 2.79 68.36 0 57.2 0 30.7 0 6.98 18.14 1.4 41.86l198.02 231.59z"/>
                    <path fill="#4285F4" d="M1.39 41.86C0 46.04 0 51.63 0 57.2v397.64c0 5.57 0 9.76 1.4 15.34l216.27-214.86L1.39 41.86z"/>
                  </svg>
                  <div className="text-left">
                    <p className="text-[9px] uppercase font-bold text-slate-500 leading-none">GET IT ON</p>
                    <p className="text-sm font-bold leading-tight">Google Play</p>
                  </div>
                </button>
              </div>
            </div>
            
            {/* Custom High-Fidelity White-Themed CSS Smartphone Mockup */}
            <div className="lg:col-span-5 flex justify-center mt-6 lg:mt-0 relative">
              {/* Silver/White Phone Shell (Smaller w-170, h-320) */}
              <div className="w-[170px] h-[320px] bg-slate-100 rounded-[2.1rem] shadow-2xl relative p-1.5 flex flex-col justify-between overflow-hidden ring-4 ring-slate-200/80 border border-white">
                {/* Subtle Screen reflection effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-slate-400/5 to-transparent pointer-events-none z-30"></div>
                
                {/* Notch / Dynamic Island */}
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-12 h-2.5 bg-black rounded-full z-20 flex items-center justify-center">
                  <div className="w-1 h-1 bg-slate-900 rounded-full"></div>
                </div>
                
                {/* White Phone Screen Content */}
                <div className="w-full h-full bg-white rounded-[1.7rem] overflow-hidden p-2.5 text-slate-800 flex flex-col justify-between relative border border-slate-200 shadow-inner">
                  {/* Light Grid Background */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:1rem_1rem] pointer-events-none"></div>
                  {/* Soft Slate Glow Overlay */}
                  <div className="absolute top-[-5%] left-[-5%] w-[100px] h-[100px] bg-slate-500/5 blur-xl rounded-full pointer-events-none"></div>
                  
                  {/* Invisible spacer since status bar signal/clock are removed */}
                  <div className="h-4 flex-shrink-0"></div>
                  
                  {/* App Screen Content */}
                  <div className="relative z-10 flex-grow flex flex-col justify-between">
                    <div className="space-y-2">
                      {/* App Header logo */}
                      <div className="flex justify-between items-center px-1">
                        <span className="font-headline font-black text-[9px] tracking-tight text-slate-900">Cablo</span>
                        <div className="w-3.5 h-3.5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                          <span className="material-symbols-outlined text-[6.5px] text-slate-600">person</span>
                        </div>
                      </div>
                      
                      {/* Car Visual Container */}
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-1.5 text-center relative overflow-hidden shadow-xs">
                        <span className="text-[4.5px] font-black uppercase text-slate-700 tracking-wider block mb-0.5">Active Drive</span>
                        <h4 className="text-[8px] font-bold text-slate-850 mb-0.5">Tesla Model Y Plaid</h4>
                        
                        <svg className="w-20 h-6 mx-auto text-slate-800 fill-none stroke-current" viewBox="0 0 100 45" strokeWidth="1.5">
                          <path d="M 5,28 C 15,28 20,27 25,25 C 28,21 35,16 48,15 C 60,14 78,16 83,21 C 88,23 92,26 95,29 C 96,33 93,34 90,34 C 88,34 85,34 83,34 M 83,34 C 82,30 78,28 74,28 C 70,28 66,31 66,35 M 34,35 C 34,31 30,28 26,28 C 22,28 18,31 18,35 M 18,35 C 15,35 10,34 7,33 C 5,32 5,30 5,28" />
                          <circle cx="26" cy="35" r="5" className="fill-white stroke-slate-800" strokeWidth="1" />
                          <circle cx="74" cy="35" r="5" className="fill-white stroke-slate-800" strokeWidth="1" />
                        </svg>
                      </div>
                      
                      {/* Car Details / Stats */}
                      <div className="grid grid-cols-2 gap-1 px-0.5">
                        <div className="bg-slate-50 border border-slate-100 p-1 rounded-md text-center shadow-xs">
                          <span className="text-[4.5px] text-slate-400 uppercase font-black block">Battery</span>
                          <span className="text-[8px] font-bold text-emerald-600">92%</span>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 p-1 rounded-md text-center shadow-xs">
                          <span className="text-[4.5px] text-slate-400 uppercase font-black block">Range</span>
                          <span className="text-[8px] font-bold text-slate-800">348 mi</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Glowing Key Button */}
                    <div className="mt-2.5 mb-1 text-center">
                      <div className="inline-block relative">
                        <div className="absolute inset-0 bg-slate-900 rounded-full animate-ping opacity-10"></div>
                        <button className="relative w-7 h-7 bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-full flex items-center justify-center shadow-md shadow-slate-900/20 border border-slate-800 cursor-pointer">
                          <span className="material-symbols-outlined text-[10px]">vpn_key</span>
                        </button>
                      </div>
                      <span className="block text-[5px] text-slate-400 uppercase font-black tracking-widest mt-1">Hold to Unlock</span>
                    </div>
                  </div>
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
