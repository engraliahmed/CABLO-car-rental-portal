import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { fleet } from '../data/fleet';

function SearchResults() {
  const navigate = useNavigate();
  const { searchParams } = useRent();

  const [filters, setFilters] = useState({
    types: ['Sedan', 'Luxury'], // Defaults mimicking previous checked boxes
    fuel: 'Petrol/Diesel',
    transmission: 'Automatic',
    features: []
  });

  const handleTypeToggle = (type) => {
    setFilters(prev => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type]
    }));
  };

  const handleFeatureToggle = (feature) => {
    setFilters(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const filteredFleet = useMemo(() => {
    return fleet.filter(car => {
      // Very loose match for type (if they select SUV, show SUV. If they select Luxury, show categories matching luxury)
      const matchesType = filters.types.length === 0 || 
                          filters.types.includes(car.type) || 
                          filters.types.includes(car.category);
      
      const matchesFuel = !filters.fuel || car.specs.fuel.includes(filters.fuel) || filters.fuel === car.specs.fuel;
      const matchesTrans = car.specs.transmission === filters.transmission;

      const matchesFeatures = filters.features.every(feat => car.features.includes(feat));

      return matchesType && matchesTrans && matchesFuel && matchesFeatures;
    });
  }, [filters]);

  const locationDisplay = searchParams.location || 'London Heathrow Terminal 5';
  const currentDates = searchParams.pickupDate || 'Oct 12 - Oct 15';

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-12 pt-32 pb-24">
      {/* Search Summary Header */}
      <header className="mb-24">
        <h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tight text-primary mb-2">
          {filteredFleet.length} vehicles available in {locationDisplay.split(',')[0]}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-on-surface-variant font-medium">
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_today</span> {currentDates}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-outline-variant hidden sm:block"></span>
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">location_on</span> {locationDisplay}</span>
        </div>
      </header>

      <div className="flex flex-col xl:flex-row gap-12 lg:gap-12">
        {/* Sidebar Filters */}
        <aside className="w-full xl:w-72 flex-shrink-0 space-y-10">
          {/* Price Range */}
          <div>
            <h3 className="font-headline text-3xl font-bold text-primary mb-6">Price Range</h3>
            <div className="space-y-4">
              <div className="h-1 bg-surface-container-highest rounded-full relative">
                <div className="absolute inset-y-0 left-0 right-1/4 bg-secondary rounded-full"></div>
                <div className="absolute -top-2 left-0 w-5 h-5 bg-surface-container-lowest border-2 border-secondary rounded-full shadow-sm"></div>
                <div className="absolute -top-2 right-1/4 w-5 h-5 bg-surface-container-lowest border-2 border-secondary rounded-full shadow-sm"></div>
              </div>
              <div className="flex justify-between text-sm font-medium text-on-surface-variant">
                <span>£50/day</span>
                <span>£450+/day</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-10">
            {/* Car Type */}
            <div>
              <h3 className="font-headline text-3xl font-bold text-primary mb-6">Car Type</h3>
              <div className="space-y-3">
                {['Sedan', 'SUV', 'Electric', 'Luxury'].map(t => (
                  <label key={t} className="flex items-center justify-between group cursor-pointer">
                    <span className="text-on-surface-variant group-hover:text-primary transition-colors">{t}</span>
                    <input 
                      checked={filters.types.includes(t)}
                      onChange={() => handleTypeToggle(t)}
                      className="rounded border-outline-variant text-secondary focus:ring-secondary" 
                      type="checkbox"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Transmission */}
            <div>
              <h3 className="font-headline text-3xl font-bold text-primary mb-6">Transmission</h3>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => setFilters(prev => ({...prev, transmission: 'Automatic'}))}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    filters.transmission === 'Automatic' 
                      ? 'border border-secondary bg-secondary-fixed text-on-secondary-fixed' 
                      : 'border border-outline-variant text-on-surface-variant hover:border-secondary hover:text-secondary'
                  }`}
                >Automatic</button>
                <button 
                  onClick={() => setFilters(prev => ({...prev, transmission: 'Manual'}))}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    filters.transmission === 'Manual' 
                      ? 'border border-secondary bg-secondary-fixed text-on-secondary-fixed' 
                      : 'border border-outline-variant text-on-surface-variant hover:border-secondary hover:text-secondary'
                  }`}
                >Manual</button>
              </div>
            </div>

            {/* Fuel Type */}
            <div>
              <h3 className="font-headline text-3xl font-bold text-primary mb-6">Fuel Type</h3>
              <div className="space-y-3">
                {['Electric', 'Hybrid', 'Petrol/Diesel'].map(f => (
                  <label key={f} className="flex items-center gap-3 cursor-pointer">
                    <input 
                      checked={filters.fuel === f}
                      onChange={() => setFilters({ ...filters, fuel: f })}
                      className="text-secondary focus:ring-secondary border-outline-variant" 
                      name="fuel" 
                      type="radio"
                    />
                    <span className="text-on-surface-variant">{f}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Features */}
            <div>
              <h3 className="font-headline text-3xl font-bold text-primary mb-6">Features</h3>
              <div className="space-y-3">
                {['GPS Navigation', 'Leather Seats', 'Sunroof'].map(feat => (
                  <label key={feat} className="flex items-center gap-3 cursor-pointer">
                    <input 
                      checked={filters.features.includes(feat)}
                      onChange={() => handleFeatureToggle(feat)}
                      className="rounded border-outline-variant text-secondary focus:ring-secondary" 
                      type="checkbox"
                    />
                    <span className="text-on-surface-variant">{feat}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Grid of Car Cards */}
        <div className="flex-grow">
          {filteredFleet.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-surface-container-low rounded-xl text-center">
              <span className="material-symbols-outlined text-lg text-outline-variant mb-4">search_off</span>
              <h3 className="text-3xl font-bold text-primary mb-2">No vehicles found</h3>
              <p className="text-on-surface-variant">Try adjusting your filters to see more results.</p>
              <button 
                onClick={() => setFilters({ types: [], fuel: '', transmission: 'Automatic', features: [] })}
                className="mt-6 px-6 py-2 bg-primary text-white rounded-lg font-bold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {filteredFleet.map(car => (
                <div 
                  key={car.id} 
                  onClick={() => navigate(`/vehicle/${car.id}`)} 
                  className="group bg-surface-container-lowest rounded-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer border border-outline-variant/10 flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-surface-container-high relative">
                    <img 
                      alt={car.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                      src={car.image}
                    />
                    {car.badge && (
                      <div className="absolute top-4 left-4 bg-tertiary-fixed text-on-tertiary-fixed px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                        {car.badge}
                      </div>
                    )}
                  </div>
                  <div className="p-6 md:p-12 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className="font-headline text-5xl md:text-4xl font-extrabold text-primary mb-1">{car.name}</h2>
                        <p className="text-on-surface-variant text-xs md:text-sm font-medium">{car.tagline}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl md:text-4xl font-extrabold text-secondary">£{car.price}<span className="text-xs md:text-sm font-normal text-on-surface-variant">/day</span></p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 md:gap-4 mb-auto pb-8">
                      <div className="flex flex-col items-center p-2 md:p-3 bg-surface-container rounded-lg">
                        <span className="material-symbols-outlined text-primary mb-1 text-sm md:text-base">airline_seat_recline_normal</span>
                        <span className="text-[9px] md:text-[10px] font-bold text-on-surface-variant uppercase text-center">{car.specs.seats} Seats</span>
                      </div>
                      <div className="flex flex-col items-center p-2 md:p-3 bg-surface-container rounded-lg">
                        <span className="material-symbols-outlined text-primary mb-1 text-sm md:text-base">luggage</span>
                        <span className="text-[9px] md:text-[10px] font-bold text-on-surface-variant uppercase text-center">{car.specs.luggage} Bags</span>
                      </div>
                      <div className="flex flex-col items-center p-2 md:p-3 bg-surface-container rounded-lg">
                        <span className="material-symbols-outlined text-primary mb-1 text-sm md:text-base">settings</span>
                        <span className="text-[9px] md:text-[10px] font-bold text-on-surface-variant uppercase text-center">
                          {car.specs.transmission.substring(0, 4)}
                        </span>
                      </div>
                    </div>
                    <button className="w-full bg-primary text-on-primary py-3 md:py-4 rounded-lg font-bold hover:bg-secondary transition-colors duration-300 linear-polish mt-4">
                      Select Vehicle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-32 flex justify-center">
            <button 
              onClick={() => alert('No additional records matched the current criteria from the global database.')}
              className="px-12 py-4 bg-surface-container border border-outline-variant text-primary font-bold rounded-lg hover:bg-surface-container-high transition-colors"
            >
              Load More Results
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default SearchResults;
