import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { fleet } from '../data/fleet';

function VehicleDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { searchParams, updateBooking } = useRent();
  const [car, setCar] = useState(null);
  const [protection, setProtection] = useState(true);

  useEffect(() => {
    // Basic route param lookup
    const foundCar = fleet.find(c => c.id === parseInt(id));
    if (foundCar) {
      setCar(foundCar);
    } else {
      // Fallback if param is invalid
      setCar(fleet[0]);
    }
  }, [id]);

  if (!car) return null;

  // Derive days calculation (mock logic, falling back to 3 days if no dates selected)
  const rentalDays = searchParams.pickupDate && searchParams.dropoffDate ? 3 : 3; 
  
  const baseTotal = car.price * rentalDays;
  const protectionCost = protection ? 45 : 0;
  const serviceFee = 22.50;
  const grandTotal = baseTotal + protectionCost + serviceFee;

  const handleBooking = () => {
    updateBooking({
      vehicleId: car.id,
      totalPrice: grandTotal,
      days: rentalDays,
      protectionAdded: protection
    });
    navigate('/checkout');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-12 py-24 pt-32">
      {/* Hero Gallery Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-32">
        <div className="lg:col-span-8 h-[500px] md:h-[500px] rounded-xl overflow-hidden shadow-sm">
          <img className="w-full h-full object-cover" src={car.image} alt={car.name}/>
        </div>
        <div className="hidden lg:grid lg:col-span-4 grid-rows-2 gap-4 h-[500px]">
          <div className="rounded-xl overflow-hidden shadow-sm">
            <img className="w-full h-full object-cover transform scale-125" src={car.image} alt="Detail view 1"/>
          </div>
          <div className="rounded-xl overflow-hidden shadow-sm relative group">
            <img className="w-full h-full object-cover transform scale-150 rotate-2 opacity-90" src={car.image} alt="Detail view 2"/>
            <div 
              onClick={() => alert('Immersive gallery integration pending.')}
              className="absolute inset-0 bg-primary/40 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <span className="text-white font-semibold">View External Gallery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Details */}
        <div className="lg:col-span-8 space-y-12">
          {/* Title & Header */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-secondary font-semibold uppercase tracking-widest text-xs">
              <span>{car.category}</span>
              <span className="w-1 h-1 bg-outline-variant rounded-full"></span>
              <span>{car.type}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-headline font-extrabold tracking-tighter text-primary">{car.name}</h1>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex text-tertiary-fixed-dim">
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
              </div>
              <span className="text-on-surface-variant font-medium">(Verified Fleet)</span>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 md:p-12 rounded-xl bg-surface-container-low">
            <div className="flex flex-col items-center text-center p-2 md:p-4">
              <span className="material-symbols-outlined text-secondary mb-2 text-lg md:text-xl">bolt</span>
              <span className="text-[10px] md:text-xs uppercase tracking-wider text-on-surface-variant font-bold">Fuel/Drive</span>
              <span className="text-base md:text-lg font-headline font-bold text-primary">{car.specs.fuel}</span>
            </div>
            <div className="flex flex-col items-center text-center p-2 md:p-4">
              <span className="material-symbols-outlined text-secondary mb-2 text-lg md:text-xl">speed</span>
              <span className="text-[10px] md:text-xs uppercase tracking-wider text-on-surface-variant font-bold">Transmission</span>
              <span className="text-base md:text-lg font-headline font-bold text-primary">{car.specs.transmission}</span>
            </div>
            <div className="flex flex-col items-center text-center p-2 md:p-4">
              <span className="material-symbols-outlined text-secondary mb-2 text-lg md:text-xl">airline_seat_recline_extra</span>
              <span className="text-[10px] md:text-xs uppercase tracking-wider text-on-surface-variant font-bold">Seats</span>
              <span className="text-base md:text-lg font-headline font-bold text-primary">{car.specs.seats} Passenger</span>
            </div>
            <div className="flex flex-col items-center text-center p-2 md:p-4">
              <span className="material-symbols-outlined text-secondary mb-2 text-lg md:text-xl">luggage</span>
              <span className="text-[10px] md:text-xs uppercase tracking-wider text-on-surface-variant font-bold">Luggage</span>
              <span className="text-base md:text-lg font-headline font-bold text-primary">{car.specs.luggage} Bags</span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-6">
            <h3 className="text-3xl font-headline font-bold text-primary">The {car.name} Experience</h3>
            <p className="text-on-surface-variant leading-relaxed text-lg max-w-2xl">
              {car.tagline}. Step into a cabin designed for the modern concierge experience, where premium engineering meets uncompromising materials. Equipped with top-tier technology including {car.features.join(", ")}.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {car.features.map(f => (
                <div key={f} className="flex items-center gap-3 p-4 border border-outline-variant/20 rounded-lg bg-surface-container-lowest">
                  <span className="material-symbols-outlined text-tertiary-fixed-dim" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
                  <span className="text-sm font-medium text-primary">{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Protection Options */}
          <div className="space-y-6 pt-8 border-t border-surface-container-highest">
            <h3 className="text-3xl font-headline font-bold text-primary">Enhance Your Journey</h3>
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-xl bg-surface-container transition-colors hover:bg-surface-container-high gap-4">
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-primary text-lg">verified_user</span>
                  <div>
                    <p className="font-bold text-primary">Premium Protection (+£45)</p>
                    <p className="text-sm text-on-surface-variant">Zero-deductible coverage for peace of mind.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer ml-auto md:ml-0">
                  <input 
                    checked={protection} 
                    onChange={(e) => setProtection(e.target.checked)} 
                    className="sr-only peer" 
                    type="checkbox"
                  />
                  <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Booking Sidebar */}
        <aside className="lg:col-span-4 sticky top-28 mt-8 lg:mt-0">
          <div className="bg-surface-container-lowest p-6 md:p-12 rounded-xl shadow-[0px_24px_48px_-12px_rgba(19,27,46,0.08)] space-y-8 border border-outline-variant/10">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-on-surface-variant text-sm font-medium">Daily Rate</span>
                <h4 className="text-xl font-headline font-extrabold text-primary">£{car.price}<span className="text-lg font-normal text-on-surface-variant">/day</span></h4>
              </div>
              <div className="px-3 py-1 bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold rounded-full">
                AVAILABLE
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Pickup &amp; Return</label>
                <div className="flex flex-col gap-2 p-4 bg-surface-container-low rounded-lg border border-outline-variant/10">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-lg">location_on</span>
                    <span className="text-sm font-medium">{searchParams.location || 'London Heathrow'}</span>
                  </div>
                  <div className="h-[1px] bg-outline-variant/20 w-full"></div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-lg">calendar_month</span>
                    <span className="text-sm font-medium">{searchParams.pickupDate || 'Oct 12 - Oct 15'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-surface-container">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">{rentalDays} Days Rental</span>
                <span className="text-primary font-medium">£{baseTotal.toFixed(2)}</span>
              </div>
              {protection && (
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Premium Protection</span>
                  <span className="text-primary font-medium">£{protectionCost.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Service Fee</span>
                <span className="text-primary font-medium">£{serviceFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-4 text-xl font-headline font-extrabold text-primary border-t border-outline-variant/10 mt-4">
                <span>Total</span>
                <span>£{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handleBooking}
              className="w-full py-4 rounded-lg bg-secondary text-white font-bold text-lg hover:bg-secondary-container transition-all active:scale-[0.98] shadow-lg shadow-secondary/20 linear-polish flex items-center justify-center gap-2"
            >
              Continue to Booking <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <p className="text-center text-xs text-on-surface-variant font-medium">Free cancellation up to 24 hours before pickup.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default VehicleDetails;
