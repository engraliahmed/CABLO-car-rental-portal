import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';
import { USA_LOCATIONS } from '../data/locationsData';

function SearchResults() {
  const navigate = useNavigate();
  const { searchParams, updateSearchParams } = useRent();
  
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Finder Box Editing States
  const [isFinderOpen, setIsFinderOpen] = useState(false);
  const [editLocation, setEditLocation] = useState(searchParams.location || '');
  const [editPickupDate, setEditPickupDate] = useState(searchParams.pickupDate || '');
  const [editDropoffDate, setEditDropoffDate] = useState(searchParams.dropoffDate || '');

  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [locationSearch, setLocationSearch] = useState(searchParams.location || '');
  const [dropdownAlign, setDropdownAlign] = useState('down');
  const [validationError, setValidationError] = useState('');
  const dropdownRef = useRef(null);

  // Sync edit location search
  useEffect(() => {
    setLocationSearch(editLocation);
  }, [editLocation]);

  // Update alignment dynamically depending on space below the input
  useEffect(() => {
    if (showLocationDropdown && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 250) {
        setDropdownAlign('up');
      } else {
        setDropdownAlign('down');
      }
    }
  }, [showLocationDropdown, locationSearch]);

  // Click outside dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowLocationDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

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
    if (!editPickupDate) {
      const dayAfterTomorrow = new Date();
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
      return dayAfterTomorrow.toISOString().split('T')[0];
    }
    const pickup = new Date(editPickupDate);
    pickup.setDate(pickup.getDate() + 1);
    return pickup.toISOString().split('T')[0];
  }, [editPickupDate]);

  const formatDateDisplay = useCallback((dateStr, defaultText = 'Select Date') => {
    if (!dateStr) return defaultText;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }, []);

  // Filter States
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [maxPrice, setMaxPrice] = useState(450);
  const [selectedTransmissions, setSelectedTransmissions] = useState([]);
  const [selectedFuels, setSelectedFuels] = useState([]);
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  
  // Sort State
  const [sortBy, setSortBy] = useState('recommended');
  
  // Mobile Filter Drawer Toggle
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync edits when context changes
  useEffect(() => {
    setEditLocation(searchParams.location || '');
    setEditPickupDate(searchParams.pickupDate || '');
    setEditDropoffDate(searchParams.dropoffDate || '');
  }, [searchParams]);

  // Fetch fleet from database API
  useEffect(() => {
    const fetchFleet = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/vehicles`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch fleet.');
        }
        setVehicles(data);
      } catch (err) {
        setError('Could not load vehicles from database. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchFleet();
  }, []);

  const handleUpdateSearch = (e) => {
    e.preventDefault();
    if (!editLocation || !editLocation.trim()) {
      setValidationError('Please select a pickup location.');
      return;
    }
    
    // Enforce selection of a valid city from USA_LOCATIONS
    const isValidLocation = USA_LOCATIONS.some(
      loc => loc.city.toLowerCase() === editLocation.toLowerCase() || 
             loc.name.toLowerCase() === editLocation.toLowerCase()
    );
    if (!isValidLocation) {
      setValidationError('Please select a valid USA location from the options.');
      return;
    }

    if (!editPickupDate || !editPickupDate.trim()) {
      setValidationError('Please select a pickup date.');
      return;
    }
    if (!editDropoffDate || !editDropoffDate.trim()) {
      setValidationError('Please select a return date.');
      return;
    }

    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const pickup = new Date(editPickupDate);
    if (pickup < tomorrow) {
      setValidationError('Pickup date must be tomorrow or later.');
      return;
    }

    const dropoff = new Date(editDropoffDate);
    if (dropoff <= pickup) {
      setValidationError('Return date must be after pickup date.');
      return;
    }

    setValidationError('');
    updateSearchParams({
      location: editLocation,
      pickupDate: editPickupDate,
      dropoffDate: editDropoffDate
    });
    setIsFinderOpen(false);
  };

  const handleTypeToggle = useCallback((type) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  }, []);

  const handleTransToggle = useCallback((trans) => {
    setSelectedTransmissions(prev => 
      prev.includes(trans) ? prev.filter(t => t !== trans) : [...prev, trans]
    );
  }, []);

  const handleFuelToggle = useCallback((fuel) => {
    setSelectedFuels(prev => 
      prev.includes(fuel) ? prev.filter(f => f !== fuel) : [...prev, fuel]
    );
  }, []);

  const handleFeatureToggle = useCallback((feat) => {
    setSelectedFeatures(prev => 
      prev.includes(feat) ? prev.filter(f => f !== feat) : [...prev, feat]
    );
  }, []);

  const clearAllFilters = useCallback(() => {
    setSelectedTypes([]);
    setMaxPrice(450);
    setSelectedTransmissions([]);
    setSelectedFuels([]);
    setSelectedFeatures([]);
  }, []);

  // Check if any filter is active
  const hasActiveFilters = useMemo(() => {
    return selectedTypes.length > 0 ||
           maxPrice < 450 ||
           selectedTransmissions.length > 0 ||
           selectedFuels.length > 0 ||
           selectedFeatures.length > 0;
  }, [selectedTypes, maxPrice, selectedTransmissions, selectedFuels, selectedFeatures]);

  // Filter and Sort Logic
  const filteredAndSortedFleet = useMemo(() => {
    let result = vehicles.filter(car => {
      const matchesType = selectedTypes.length === 0 || 
                          selectedTypes.includes(car.type) || 
                          selectedTypes.includes(car.category);
      
      const matchesPrice = car.price <= maxPrice;
      
      const matchesTrans = selectedTransmissions.length === 0 || 
                           (car.specs && selectedTransmissions.includes(car.specs.transmission));

      const matchesFuel = selectedFuels.length === 0 || 
                          (car.specs && selectedFuels.includes(car.specs.fuel));

      const matchesFeatures = selectedFeatures.every(feat => car.features && car.features.includes(feat));

      return matchesType && matchesPrice && matchesTrans && matchesFuel && matchesFeatures;
    });

    // Apply Sorting — sort a COPY to avoid mutating the filtered array
    let sorted = [...result];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'seats-desc') {
      sorted.sort((a, b) => (b.specs?.seats || 0) - (a.specs?.seats || 0));
    } else if (sortBy === 'rating-desc') {
      const getRating = (id) => 4.5 + (id % 5) * 0.1;
      sorted.sort((a, b) => getRating(b.id) - getRating(a.id));
    }

    return sorted;
  }, [vehicles, selectedTypes, maxPrice, selectedTransmissions, selectedFuels, selectedFeatures, sortBy]);

  // Stable Rating Calculator for display
  const getVehicleRating = (id) => {
    const rating = 4.5 + (id % 5) * 0.1;
    const reviews = 80 + (id * 17) % 120;
    return { rating: rating.toFixed(1), count: reviews };
  };

  const locationDisplay = searchParams.location || 'London Heathrow (LHR)';
  const currentDates = searchParams.pickupDate 
    ? `${searchParams.pickupDate} - ${searchParams.dropoffDate || 'End Date'}`
    : 'Oct 12 - Oct 15';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center pt-32">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold text-xs mt-4 tracking-wider uppercase">Loading Cablo Fleet...</p>
      </div>
    );
  }

  // Common filter element rendering helper to keep code modular
  const renderFilterPanel = (isMobile = false) => (
    <div className="space-y-6">
      {/* Price Slider */}
      <div className="bg-white p-5 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Price Range</h3>
          <span className="text-xs font-black text-slate-900">Max: £{maxPrice}/day</span>
        </div>
        <input 
          type="range"
          min="50"
          max="450"
          step="10"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
        />
        <div className="flex justify-between text-[9px] font-bold text-slate-400 mt-2">
          <span>£50/day</span>
          <span>£450+/day</span>
        </div>
      </div>

      {/* Vehicle Type */}
      <div className="bg-white p-5 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Vehicle Type</h3>
        <div className="space-y-2.5">
          {['Sedan', 'SUV', 'Electric', 'Luxury'].map(type => {
            const isChecked = selectedTypes.includes(type);
            return (
              <button 
                key={type}
                onClick={() => handleTypeToggle(type)}
                className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                  isChecked 
                    ? 'border-slate-900 bg-slate-900/5 text-slate-900' 
                    : 'border-slate-100/50 text-slate-500 hover:bg-slate-50/50 hover:text-slate-800'
                }`}
              >
                <span>{type}</span>
                {isChecked && <span className="material-symbols-outlined text-[16px] text-slate-900">done</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Transmission */}
      <div className="bg-white p-5 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Transmission</h3>
        <div className="grid grid-cols-2 gap-2">
          {['Automatic', 'Manual'].map(trans => {
            const isChecked = selectedTransmissions.includes(trans);
            return (
              <button
                key={trans}
                onClick={() => handleTransToggle(trans)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition-all ${
                  isChecked
                    ? 'border-slate-900 bg-slate-900/5 text-slate-900'
                    : 'border-slate-100/50 text-slate-500 hover:bg-slate-50/50 hover:text-slate-800'
                }`}
              >
                {trans}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fuel Type */}
      <div className="bg-white p-5 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Fuel Power</h3>
        <div className="space-y-2">
          {['Electric', 'Hybrid', 'Petrol/Diesel'].map(fuel => {
            const isChecked = selectedFuels.includes(fuel);
            return (
              <label 
                key={fuel}
                className="flex items-center justify-between px-3 py-1.5 rounded-xl hover:bg-slate-50/50 cursor-pointer text-xs"
              >
                <span className="text-slate-500 font-semibold">{fuel}</span>
                <input 
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleFuelToggle(fuel)}
                  className="rounded border-slate-200 text-slate-900 focus:ring-slate-900 h-4 w-4 cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* Premium Features */}
      <div className="bg-white p-5 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Premium Features</h3>
        <div className="space-y-2">
          {['GPS Navigation', 'Leather Seats', 'Sunroof'].map(feat => {
            const isChecked = selectedFeatures.includes(feat);
            return (
              <label 
                key={feat}
                className="flex items-center justify-between px-3 py-1.5 rounded-xl hover:bg-slate-50/50 cursor-pointer text-xs"
              >
                <span className="text-slate-500 font-semibold">{feat}</span>
                <input 
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleFeatureToggle(feat)}
                  className="rounded border-slate-200 text-slate-900 focus:ring-slate-900 h-4 w-4 cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </div>
      
      {hasActiveFilters && (
        <button
          onClick={clearAllFilters}
          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-slate-100 flex items-center justify-center gap-1.5 cursor-pointer border-none"
        >
          <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <main className="min-h-screen pt-24 pb-16 px-8 md:px-12 lg:px-16 max-w-7xl mx-auto space-y-6 bg-slate-50/50 text-slate-800">
      
      {/* 1. Header Finder Panel */}
      <section className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.015)] flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Cablo Executive Fleet</span>
            <h1 className="text-3xl font-black text-slate-950 tracking-tight leading-none">Find Your Vehicle</h1>
            <div className="flex flex-wrap items-center gap-3 text-slate-450 text-xs font-semibold pt-1">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-slate-400">location_on</span>
                {locationDisplay}
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-350"></span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-slate-400">calendar_today</span>
                {currentDates}
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsFinderOpen(!isFinderOpen)}
            className="self-start md:self-auto px-4 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 border-none"
          >
            <span className="material-symbols-outlined text-[16px]">{isFinderOpen ? 'close' : 'edit_square'}</span>
            Modify Search
          </button>
        </div>

        {/* Collapsible Finder Form */}
        {isFinderOpen && (
          <div className="pt-6 border-t border-slate-100 flex flex-col gap-4">
            {validationError && (
              <div className="px-3 py-1.5 bg-red-50 border border-red-100 rounded-lg text-[11px] font-bold text-red-655 flex items-center gap-1.5 self-start w-full">
                <span className="material-symbols-outlined text-[14px]">warning</span>
                {validationError}
              </div>
            )}
            <form onSubmit={handleUpdateSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end animate-fade-in">
              {/* Pickup Location Autocomplete */}
              <div ref={dropdownRef} className="space-y-1 relative">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Pickup Location</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">location_on</span>
                  <input 
                    type="text" 
                    value={locationSearch}
                    onFocus={() => setShowLocationDropdown(true)}
                    onChange={(e) => {
                      setLocationSearch(e.target.value);
                      setEditLocation(e.target.value);
                      setShowLocationDropdown(true);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:bg-white"
                    placeholder="Select City or Airport"
                    required
                  />
                </div>
                
                {showLocationDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 max-h-[200px] overflow-y-auto z-50 p-3 flex flex-col gap-3">
                    {Object.keys(groupedLocations).length > 0 ? (
                      Object.keys(groupedLocations).map((state) => (
                        <div key={state} className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2">{state}</span>
                          <div className="space-y-0.5">
                            {groupedLocations[state].map((loc) => (
                              <button
                                key={loc.id}
                                type="button"
                                onClick={() => {
                                  setEditLocation(loc.city);
                                  setLocationSearch(loc.city);
                                  setShowLocationDropdown(false);
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between transition-colors border-none bg-transparent"
                              >
                                <div className="flex items-center gap-1.5">
                                  <span className="material-symbols-outlined text-slate-400 text-sm">
                                    {loc.type === 'Airport' ? 'flight' : 'location_on'}
                                  </span>
                                  <span>{loc.name}</span>
                                </div>
                                <span className="text-[9px] text-slate-400 bg-slate-100 px-1 rounded font-black">{loc.code}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 font-bold text-center py-2">No locations found</p>
                    )}
                  </div>
                )}
              </div>
              {/* Pickup Date Picker */}
              <div className="space-y-1 relative">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Pickup Date</label>
                <div className="relative flex items-center justify-between w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold h-9 hover:bg-slate-100/50 hover:border-slate-300 transition-colors cursor-pointer">
                  <span>{formatDateDisplay(editPickupDate, 'Select Pickup')}</span>
                  <span className="material-symbols-outlined text-slate-400 text-base">calendar_month</span>
                  <input 
                    type="date" 
                    min={getTomorrowDateString}
                    value={editPickupDate || ''}
                    onChange={(e) => {
                      const newPickup = e.target.value;
                      let newDropoff = editDropoffDate;
                      if (newDropoff && new Date(newDropoff) <= new Date(newPickup)) {
                        const nextDay = new Date(newPickup);
                        nextDay.setDate(nextDay.getDate() + 1);
                        newDropoff = nextDay.toISOString().split('T')[0];
                      }
                      setEditPickupDate(newPickup);
                      if (newDropoff !== editDropoffDate) {
                        setEditDropoffDate(newDropoff);
                      }
                    }}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                    onFocus={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    required
                  />
                </div>
              </div>

              {/* Return Date Picker */}
              <div className="space-y-1 relative">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Return Date</label>
                <div className="relative flex items-center justify-between w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold h-9 hover:bg-slate-100/50 hover:border-slate-300 transition-colors cursor-pointer">
                  <span>{formatDateDisplay(editDropoffDate, 'Select Return')}</span>
                  <span className="material-symbols-outlined text-slate-400 text-base">calendar_month</span>
                  <input 
                    type="date" 
                    min={getMinDropoffDateString}
                    value={editDropoffDate || ''}
                    onChange={(e) => setEditDropoffDate(e.target.value)}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                    onFocus={(e) => { try { e.target.showPicker(); } catch (err) {} }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 font-bold text-xs shadow-md shadow-blue-200 transition-all cursor-pointer flex items-center justify-center gap-1 border-none h-9"
              >
                Update Search
              </button>
            </form>
          </div>
        )}
      </section>

      {/* 2. active filters & sorting bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Active Filters list */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedTypes.map(t => (
            <span key={t} className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 text-slate-500 text-[10px] font-bold uppercase rounded-full">
              {t}
              <button onClick={() => handleTypeToggle(t)} className="hover:text-red-500 cursor-pointer"><span className="material-symbols-outlined text-[12px] block">close</span></button>
            </span>
          ))}
          {selectedTransmissions.map(tr => (
            <span key={tr} className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 text-slate-500 text-[10px] font-bold uppercase rounded-full">
              {tr}
              <button onClick={() => handleTransToggle(tr)} className="hover:text-red-500 cursor-pointer"><span className="material-symbols-outlined text-[12px] block">close</span></button>
            </span>
          ))}
          {selectedFuels.map(f => (
            <span key={f} className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 text-slate-500 text-[10px] font-bold uppercase rounded-full">
              {f}
              <button onClick={() => handleFuelToggle(f)} className="hover:text-red-500 cursor-pointer"><span className="material-symbols-outlined text-[12px] block">close</span></button>
            </span>
          ))}
          {selectedFeatures.map(feat => (
            <span key={feat} className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 text-slate-500 text-[10px] font-bold uppercase rounded-full">
              {feat}
              <button onClick={() => handleFeatureToggle(feat)} className="hover:text-red-500 cursor-pointer"><span className="material-symbols-outlined text-[12px] block">close</span></button>
            </span>
          ))}
          {maxPrice < 450 && (
            <span className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 text-slate-500 text-[10px] font-bold uppercase rounded-full">
              &lt; £{maxPrice}/day
              <button onClick={() => setMaxPrice(450)} className="hover:text-red-500 cursor-pointer"><span className="material-symbols-outlined text-[12px] block">close</span></button>
            </span>
          )}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto flex-shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sort By</span>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="recommended">Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Rating: Highest First</option>
            <option value="seats-desc">Passengers: Most First</option>
          </select>
        </div>
      </section>

      {/* 3. Main Catalog columns */}
      <div className="flex flex-col lg:flex-row gap-8 items-start relative">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-28 space-y-6">
          {renderFilterPanel()}
        </aside>

        {/* Fleet Grid */}
        <div className="flex-grow w-full">
          {filteredAndSortedFleet.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl text-center shadow-[0_8px_30px_rgba(0,0,0,0.015)] border border-slate-100">
              <span className="material-symbols-outlined text-slate-300 text-5xl">search_off</span>
              <h3 className="font-extrabold text-slate-800 mt-4 text-lg">No vehicles match your criteria</h3>
              <p className="text-slate-450 text-xs mt-1 max-w-xs font-medium">Try clearing your filters or widening your price margins to browse available cars.</p>
              <button 
                onClick={clearAllFilters}
                className="mt-6 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer shadow-md shadow-slate-100 border-none"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAndSortedFleet.map(car => {
                const { rating, count } = getVehicleRating(car.id);
                return (
                  <div 
                    key={car.id} 
                    onClick={() => navigate(`/vehicle/${car.id}`)} 
                    className="group bg-white rounded-2xl overflow-hidden hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col shadow-[0_8px_25px_rgba(0,0,0,0.01)] border border-slate-100/70"
                  >
                    {/* Visual Card Media */}
                    <div className="aspect-[16/9] overflow-hidden bg-slate-50 relative animate-fade-in">
                      <img 
                        alt={car.name} 
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" 
                        src={car.image}
                      />
                      
                      {/* Floating Category/Badge Overlays */}
                      <div className="absolute top-3.5 left-3.5 flex gap-1.5 z-10">
                        {car.status && car.status !== 'Available' ? (
                          <div className={`px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shadow-sm ${
                            car.status === 'Rented' ? 'bg-blue-600 text-white' : 'bg-slate-500 text-white'
                          }`}>
                            {car.status === 'Rented' ? 'Rented' : 'Maintenance'}
                          </div>
                        ) : car.badge ? (
                          <div className="bg-slate-900/90 backdrop-blur-md text-white px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shadow-sm">
                            {car.badge}
                          </div>
                        ) : (
                          <div className="bg-slate-900/90 backdrop-blur-md text-white px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shadow-sm">
                            {car.category}
                          </div>
                        )}
                      </div>
                      
                      {/* Floating Rating overlay */}
                      <div className="absolute top-3.5 right-3.5 bg-white/95 backdrop-blur-md text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 shadow-xs">
                        <span className="material-symbols-outlined text-[11px] text-amber-500" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span>{rating}</span>
                      </div>
 
                      {/* Glass Rate Overlay */}
                      <div className="absolute bottom-3 right-3 bg-slate-950/85 backdrop-blur-md text-white px-2.5 py-1 rounded-lg text-[11px] font-black shadow-md">
                        £{car.price} <span className="text-[9px] text-slate-400 font-medium">/ day</span>
                      </div>
                    </div>
 
                    {/* Metadata Box */}
                    <div className="p-4.5 flex flex-col flex-grow justify-between space-y-4">
                      <div className="space-y-1">
                        <h2 className="text-sm font-extrabold text-slate-900 group-hover:text-slate-700 transition-colors leading-tight tracking-tight">{car.name}</h2>
                        <p className="text-slate-400 text-[11px] font-semibold leading-tight truncate">{car.tagline || 'Premium executive mobility vehicle.'}</p>
                      </div>
                      
                      {/* Specs Row */}
                      <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-3.5">
                        <div className="flex flex-col items-center p-1.5 bg-slate-50/50 rounded-lg">
                          <span className="material-symbols-outlined text-slate-400 mb-0.5 text-xs">airline_seat_recline_normal</span>
                          <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">{car.specs?.seats} Seats</span>
                        </div>
                        <div className="flex flex-col items-center p-1.5 bg-slate-50/50 rounded-lg">
                          <span className="material-symbols-outlined text-slate-400 mb-0.5 text-xs">luggage</span>
                          <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">{car.specs?.luggage} Bags</span>
                        </div>
                        <div className="flex flex-col items-center p-1.5 bg-slate-50/50 rounded-lg">
                          <span className="material-symbols-outlined text-slate-400 mb-0.5 text-xs">settings</span>
                          <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">
                            {car.specs?.transmission?.substring(0, 4)}
                          </span>
                        </div>
                      </div>
                      
                      {car.status && car.status !== 'Available' ? (
                        <button 
                          disabled
                          onClick={(e) => e.stopPropagation()}
                          className="w-full bg-slate-100 text-slate-400 py-2 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-not-allowed border-none"
                        >
                          {car.status === 'Rented' ? 'Currently Rented' : 'Under Maintenance'}
                        </button>
                      ) : (
                        <button className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg font-bold text-[11px] transition-all duration-300 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer border-none">
                          Reserve Vehicle
                          <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Filter FAB for Mobile */}
      <button 
        onClick={() => setMobileFiltersOpen(true)}
        className="fixed bottom-6 right-6 lg:hidden z-40 bg-slate-950 hover:bg-slate-850 text-white rounded-full px-5 py-3 shadow-2xl flex items-center gap-2 font-bold text-xs active:scale-95 border border-slate-800"
      >
        <span className="material-symbols-outlined text-sm">filter_alt</span>
        Filters
      </button>

      {/* Slide-out Mobile Filters Drawer Overlay */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          {/* Overlay backdrop */}
          <div 
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          ></div>
          
          {/* Drawer content */}
          <div className="relative w-80 max-w-full bg-slate-50 h-full overflow-y-auto p-6 shadow-2xl animate-slide-in flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-850 uppercase tracking-widest">Filter Fleet</h2>
              <button 
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
            
            <div className="flex-grow">
              {renderFilterPanel(true)}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default SearchResults;
