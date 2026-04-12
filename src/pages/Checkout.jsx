import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { fleet } from '../data/fleet';

function Checkout() {
  const navigate = useNavigate();
  const { searchParams, bookingDetails } = useRent();
  const [car, setCar] = useState(null);

  useEffect(() => {
    // Attempt to hydrate car details based on context
    if (bookingDetails.vehicleId) {
      const found = fleet.find(c => c.id === bookingDetails.vehicleId);
      setCar(found);
    } else {
      // Fake state just to hold the UI if user accesses /checkout directly
      setCar(fleet[0]);
    }
  }, [bookingDetails]);

  if (!car) return null;

  // Derive dynamic pricing matching VehicleDetails view
  const rentalDays = bookingDetails.days || 3;
  const baseTotal = car.price * rentalDays;
  const protectionCost = bookingDetails.protectionAdded !== false ? 45 : 0; 
  const taxes = baseTotal * 0.15; // Mock 15% tax
  const totalAmount = baseTotal + protectionCost + taxes;

  return (
    <div className="bg-background text-on-surface pt-20">
      <main className="max-w-7xl mx-auto px-4 md:px-12 py-24">
        {/* Progress Indicator */}
        <div className="flex items-center justify-start gap-4 md:gap-12 mb-24 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-bold text-sm">1</div>
            <span className="font-headline font-semibold text-primary">Details</span>
          </div>
          <div className="w-8 md:w-12 h-[2px] bg-surface-container-highest"></div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-bold text-sm border border-outline-variant/20">2</div>
            <span className="font-headline font-medium text-on-surface-variant">Payment</span>
          </div>
          <div className="w-8 md:w-12 h-[2px] bg-surface-container-highest"></div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-bold text-sm border border-outline-variant/20">3</div>
            <span className="font-headline font-medium text-on-surface-variant">Success</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Side: Forms */}
          <div className="lg:col-span-7 space-y-12">
            
            {/* Driver Information Section */}
            <section>
              <h2 className="text-4xl font-bold tracking-tight mb-8 text-primary">Driver Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Full Name</label>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="Johnathan Doe" type="text"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Email Address</label>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="j.doe@architectural.com" type="email"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Phone Number</label>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="+1 (555) 000-0000" type="tel"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Driver's License Number</label>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="A123-4567-890" type="text"/>
                </div>
              </div>
            </section>

            {/* Payment Method Section */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-4xl font-bold tracking-tight text-primary">Payment Method</h2>
                <div className="flex gap-2">
                  <span className="material-symbols-outlined text-on-surface-variant/40">credit_card</span>
                  <span className="material-symbols-outlined text-on-surface-variant/40">account_balance_wallet</span>
                </div>
              </div>

              <div className="p-6 md:p-12 bg-surface-container rounded-xl space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Cardholder Name</label>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="JOHNATHAN DOE" type="text"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Card Number</label>
                  <div className="relative">
                    <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 pr-12 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="0000 0000 0000 0000" type="text"/>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60">lock</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Expiry Date</label>
                    <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="MM / YY" type="text"/>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">CVV</label>
                    <input className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 focus:ring-0 focus:border-secondary transition-colors duration-200 outline-none" placeholder="000" type="text"/>
                  </div>
                </div>
              </div>
            </section>

            <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-lg border border-outline-variant/10">
              <span className="material-symbols-outlined text-secondary" style={{fontVariationSettings: "'FILL' 1"}}>verified_user</span>
              <p className="text-sm text-on-surface-variant">Your payment data is encrypted and processed securely by our global payment partner.</p>
            </div>
          </div>

          {/* Right Side: Order Summary Card */}
          <aside className="lg:col-span-5 sticky top-28 mt-8 lg:mt-0">
            <div className="bg-surface-container-lowest rounded-xl p-6 md:p-12 shadow-[0px_24px_48px_-12px_rgba(19,27,46,0.08)] border border-outline-variant/10 overflow-hidden">
              <div className="mb-8">
                <img alt={car.name} className="w-full h-48 object-cover rounded-lg mb-6" src={car.image}/>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-primary">{car.name}</h3>
                    <p className="text-sm text-on-surface-variant font-medium">{car.specs.transmission} • {car.specs.fuel} • {car.specs.seats} Passengers</p>
                  </div>
                  {car.badge && (
                    <span className="bg-tertiary-fixed text-on-tertiary-fixed px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap hidden sm:block">
                      {car.badge}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-6 mb-8 pt-6 border-t border-surface-container">
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-on-surface-variant">calendar_today</span>
                  <div className="text-sm">
                    <p className="font-semibold text-primary">{searchParams.pickupDate || 'Oct 12 - Oct 15'}</p>
                    <p className="text-on-surface-variant">{rentalDays} Days Rental</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-on-surface-variant">location_on</span>
                  <div className="text-sm">
                    <p className="font-semibold text-primary">{searchParams.location || 'London Heathrow (LHR)'}</p>
                    <p className="text-on-surface-variant">Main Pickup Spot</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 mb-10">
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Base Rental Rate ({rentalDays} days)</span>
                  <span className="text-primary font-medium">£{baseTotal.toFixed(2)}</span>
                </div>
                {protectionCost > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-on-surface-variant">Full Coverage Protection</span>
                    <span className="text-primary font-medium">£{protectionCost.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Taxes &amp; Fees</span>
                  <span className="text-primary font-medium">£{taxes.toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t border-surface-container flex flex-wrap justify-between items-end gap-2">
                  <div>
                    <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest">Total Amount</p>
                    <p className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">£{totalAmount.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-tighter">Refundable Deposit</p>
                    <p className="text-sm font-semibold text-primary">£500.00</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  alert(`Payment integration pending. Total charge attempted: £${totalAmount.toFixed(2)}`);
                  navigate('/');
                }}
                className="w-full linear-polish text-on-secondary py-4 rounded-lg font-bold text-base tracking-wide shadow-lg shadow-secondary/20 hover:opacity-90 transition-all active:scale-[0.98]"
              >
                Confirm &amp; Pay Securely
              </button>
              
              <p className="text-center text-[11px] text-on-surface-variant mt-6 px-4">
                By clicking "Confirm &amp; Pay", you agree to our <a className="underline" href="#">Terms of Service</a> and <a className="underline" href="#">Rental Agreement</a>.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Checkout;
