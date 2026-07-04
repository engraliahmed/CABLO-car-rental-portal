import React, { useState, useEffect, useMemo } from 'react';
import { EXTRAS_OPTIONS, calculateBookingBreakdown } from '../../data/bookingRules';
import { USA_LOCATIONS } from '../../data/locationsData';

const BookingEditModal = React.memo(({ booking, fleet, onSubmit, onCancel }) => {
  const formatDateForInput = (str) => {
    if (!str) return '';
    const date = new Date(str);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  };

  const calculateDaysFromDates = (pickup, dropoff) => {
    if (!pickup || !dropoff) return 1;
    const pDate = new Date(pickup);
    const dDate = new Date(dropoff);
    if (isNaN(pDate.getTime()) || isNaN(dDate.getTime())) return 1;
    const diffTime = dDate - pDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const [bypassPayment, setBypassPayment] = useState(false);
  const [formData, setFormData] = useState({
    pickupDate: '',
    dropoffDate: '',
    location: '',
    days: 1,
    protectionAdded: true,
    extras: [],
    totalPrice: 0,
    status: 'confirmed',
    vehicleId: '',
    isManualPrice: false,
    appliedPromo: '',
    discountPercentage: 0,
    reason: ''
  });

  useEffect(() => {
    const initPickup = formatDateForInput(booking.pickupDate) || new Date().toISOString().split('T')[0];
    const initDropoff = formatDateForInput(booking.dropoffDate) || (() => {
      const d = new Date(initPickup);
      d.setDate(d.getDate() + 3);
      return d.toISOString().split('T')[0];
    })();

    setFormData({
      pickupDate: initPickup,
      dropoffDate: initDropoff,
      location: booking.location,
      days: calculateDaysFromDates(initPickup, initDropoff),
      protectionAdded: booking.protectionAdded !== false,
      extras: booking.extras || [],
      totalPrice: booking.totalPrice,
      status: booking.status,
      vehicleId: booking.vehicle?.id || '',
      isManualPrice: false,
      appliedPromo: booking.appliedPromo || '',
      discountPercentage: booking.discountPercentage || 0,
      reason: ''
    });
  }, [booking]);

  const dynamicBookingBreakdown = useMemo(() => {
    const selectedCar = fleet.find(c => c.id === parseInt(formData.vehicleId));
    const carRate = selectedCar ? selectedCar.price : 0;
    return calculateBookingBreakdown(
      formData.days,
      carRate,
      formData.protectionAdded,
      formData.extras
    );
  }, [formData.days, formData.vehicleId, formData.protectionAdded, formData.extras, fleet]);

  const billingComparison = useMemo(() => {
    if (!booking || !fleet || !dynamicBookingBreakdown) return null;
    
    const originalCar = fleet.find(c => c._id === booking.vehicle?._id || c.id === booking.vehicle?.id);
    const originalCarRate = originalCar ? originalCar.price : (booking.vehicle?.price || 0);
    
    const originalBreakdown = calculateBookingBreakdown(
      booking.days || 1,
      originalCarRate,
      booking.protectionAdded !== false,
      booking.extras || []
    );

    const originalPromoPct = booking.discountPercentage || 0;
    const originalGrandTotal = booking.totalPrice || originalBreakdown.grandTotal;
    const originalDiscountAmount = originalBreakdown.grandTotal * (originalPromoPct / 100);
    
    const updatedGrandTotal = dynamicBookingBreakdown.grandTotal;
    const updatedPromoPct = formData.discountPercentage || 0;
    const updatedDiscountAmount = updatedGrandTotal * (updatedPromoPct / 100);
    const updatedFinalPrice = formData.totalPrice;
    
    return {
      originalDays: booking.days || 1,
      updatedDays: formData.days,
      
      originalBase: originalBreakdown.baseCost,
      updatedBase: dynamicBookingBreakdown.baseCost,
      
      originalProtection: originalBreakdown.protectionCost,
      updatedProtection: dynamicBookingBreakdown.protectionCost,
      
      originalExtras: originalBreakdown.totalExtrasCost,
      updatedExtras: dynamicBookingBreakdown.totalExtrasCost,
      
      originalServiceFee: originalBreakdown.serviceFee,
      updatedServiceFee: dynamicBookingBreakdown.serviceFee,
      
      originalDiscount: originalDiscountAmount,
      updatedDiscount: updatedDiscountAmount,
      
      originalTotal: originalGrandTotal,
      updatedTotal: updatedFinalPrice,
      
      netDifference: updatedFinalPrice - originalGrandTotal
    };
  }, [booking, fleet, formData.days, formData.totalPrice, formData.discountPercentage, dynamicBookingBreakdown]);

  useEffect(() => {
    if (dynamicBookingBreakdown && !formData.isManualPrice) {
      const discountPercentage = formData.discountPercentage || 0;
      const baseTotal = dynamicBookingBreakdown.grandTotal;
      const discountAmount = baseTotal * (discountPercentage / 100);
      
      setFormData(prev => ({
        ...prev,
        totalPrice: parseFloat((baseTotal - discountAmount).toFixed(2))
      }));
    }
  }, [dynamicBookingBreakdown, formData.discountPercentage, formData.isManualPrice]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    let computedVal = type === 'checkbox' ? checked : value;
    
    if (name === 'pickupDate' || name === 'dropoffDate') {
      setFormData(prev => {
        const nextState = { ...prev, [name]: value };
        nextState.days = calculateDaysFromDates(nextState.pickupDate, nextState.dropoffDate);
        return nextState;
      });
      return;
    }

    setFormData(prev => ({ ...prev, [name]: computedVal }));
  };

  const handleExtraCheckboxChange = (optionId, isChecked) => {
    setFormData(prev => {
      const currentExtras = [...prev.extras];
      if (isChecked) {
        if (!currentExtras.includes(optionId)) currentExtras.push(optionId);
      } else {
        const idx = currentExtras.indexOf(optionId);
        if (idx !== -1) currentExtras.splice(idx, 1);
      }
      return { ...prev, extras: currentExtras };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      bypassPayment
    });
  };

  const hasCostIncrease = billingComparison && billingComparison.netDifference > 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs text-left">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-sm font-black text-slate-905 uppercase tracking-wider">Modify Booking Contract</h3>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Booking ID: {booking._id} | Client: {booking.user?.name}</p>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-50 border-none cursor-pointer flex items-center">
            <span className="material-symbols-outlined text-sm font-bold">close</span>
          </button>
        </div>

        {/* Modal Body Grid */}
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-y-auto">
          
          {/* Left Column: Form Details Inputs (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Scheduling Variables */}
            <div className="bg-slate-50/50 p-4 border border-slate-150/45 rounded-2xl space-y-4">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Scheduling Parameters</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Pickup Date</label>
                  <input type="date" required name="pickupDate" value={formData.pickupDate} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Return Date</label>
                  <input type="date" required name="dropoffDate" value={formData.dropoffDate} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Pickup Terminal</label>
                  <select name="location" value={formData.location} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-850 outline-none">
                    {USA_LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.city}>{loc.name} ({loc.code})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Assigned Vehicle</label>
                  <select name="vehicleId" value={formData.vehicleId} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-850 outline-none">
                    {fleet.map(car => (
                      <option key={car.id} value={car.id}>{car.name} (£{car.price}/day)</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Extras Packages */}
            <div className="bg-slate-50/50 p-4 border border-slate-150/45 rounded-2xl space-y-3">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Add-ons & Liability Cover</h4>
              
              <label className="flex items-center gap-2.5 p-1 cursor-pointer">
                <input type="checkbox" name="protectionAdded" checked={formData.protectionAdded} onChange={handleInputChange} className="w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900" />
                <div className="text-xs">
                  <span className="font-bold text-slate-800">Premium Collision Damage Waiver (+£12.00/day)</span>
                  <p className="text-[9px] text-slate-400 font-semibold leading-tight">Zero liability deductible cover for comprehensive damage security.</p>
                </div>
              </label>

              <div className="h-px bg-slate-200/50 my-2"></div>
              
              <div className="space-y-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Convenience Extras</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXTRAS_OPTIONS.map(extra => (
                    <label key={extra.id} className="flex items-center gap-2 px-1 py-0.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.extras.includes(extra.id)}
                        onChange={(e) => handleExtraCheckboxChange(extra.id, e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-slate-900 border-slate-350 focus:ring-slate-900" 
                      />
                      <span className="text-xs text-slate-700 font-semibold">{extra.name} (+£{extra.price} {extra.rate})</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Status & Validation Logging */}
            <div className="bg-slate-50/50 p-4 border border-slate-150/45 rounded-2xl space-y-4">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Contract Properties</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Reservation Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-850 outline-none">
                    <option value="pending">Pending Admin Review</option>
                    <option value="confirmed">Confirmed / Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Coupon Code / Discount %</label>
                  <div className="flex gap-2">
                    <input type="text" name="appliedPromo" value={formData.appliedPromo} onChange={handleInputChange} className="w-1/2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" placeholder="Promo" />
                    <input type="number" name="discountPercentage" value={formData.discountPercentage} onChange={handleInputChange} className="w-1/2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" placeholder="%" />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Reason for Amendment (Appears in Audit Logs)</label>
                <input required name="reason" value={formData.reason} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" placeholder="Customer requested extension by phone" />
              </div>
            </div>

          </div>

          {/* Right Column: Invoicing and Billing Review (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="p-6 bg-slate-50 border border-slate-150/45 rounded-3xl space-y-4">
              <h4 className="text-[10px] font-black text-slate-505 uppercase tracking-widest leading-none">Billing Computation Review</h4>
              
              {billingComparison && (
                <div className="space-y-3.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-semibold">Rental Period</span>
                    <span className="font-extrabold text-slate-800">{billingComparison.originalDays} $\rightarrow$ {billingComparison.updatedDays} day(s)</span>
                  </div>

                  <div className="h-px bg-slate-200/50"></div>

                  {/* Pricing Fields Comparison */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Base Hire Fee</span>
                      <span className="font-semibold text-slate-800">£{billingComparison.originalBase.toFixed(2)} $\rightarrow$ £{billingComparison.updatedBase.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Liability Shield</span>
                      <span className="font-semibold text-slate-800">£{billingComparison.originalProtection.toFixed(2)} $\rightarrow$ £{billingComparison.updatedProtection.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Add-on Amenities</span>
                      <span className="font-semibold text-slate-800">£{billingComparison.originalExtras.toFixed(2)} $\rightarrow$ £{billingComparison.updatedExtras.toFixed(2)}</span>
                    </div>
                    {billingComparison.originalDiscount > 0 || billingComparison.updatedDiscount > 0 ? (
                      <div className="flex justify-between text-emerald-600 font-semibold">
                        <span>Discount Deducted</span>
                        <span>-£{billingComparison.originalDiscount.toFixed(2)} $\rightarrow$ -£{billingComparison.updatedDiscount.toFixed(2)}</span>
                      </div>
                    ) : null}
                  </div>

                  <div className="h-px bg-slate-200"></div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-black text-slate-900 uppercase">Original Price</span>
                      <span className="text-xs font-bold text-slate-500">£{billingComparison.originalTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-black text-slate-900 uppercase">Revised Price</span>
                      <span className="text-sm font-black text-slate-900">£{billingComparison.updatedTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="h-px bg-slate-200/50"></div>

                  {/* Net change indicator card */}
                  <div className={`p-3.5 rounded-2xl flex items-center justify-between text-xs font-black uppercase ${
                    billingComparison.netDifference > 0 
                      ? 'bg-amber-50 text-amber-800 border border-amber-100' 
                      : billingComparison.netDifference < 0 
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                        : 'bg-slate-100 text-slate-600'
                  }`}>
                    <span>Net Balance Change</span>
                    <span className="text-sm">
                      {billingComparison.netDifference > 0 ? `+£${billingComparison.netDifference.toFixed(2)}` : `£${billingComparison.netDifference.toFixed(2)}`}
                    </span>
                  </div>
                </div>
              )}

              {/* Direct override checkbox for price increase */}
              {hasCostIncrease && (
                <div className="p-4 bg-white border border-slate-150 rounded-2xl space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={bypassPayment} 
                      onChange={(e) => setBypassPayment(e.target.checked)}
                      className="w-4 h-4 rounded text-slate-905 border-slate-350 focus:ring-slate-905" 
                    />
                    <span className="text-[11px] font-black text-slate-800 uppercase tracking-wide">Bypass Client Billing</span>
                  </label>
                  <p className="text-[9px] text-slate-400 font-semibold leading-tight">
                    {bypassPayment 
                      ? "⚠️ The booking details will update immediately without generating an invoice to the client."
                      : "💬 An extension invoice of £" + billingComparison.netDifference.toFixed(2) + " will be sent. Changes stay pending until customer pay."}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                type="submit" 
                className="flex-grow py-3 rounded-xl bg-slate-905 hover:bg-slate-800 text-white font-black text-xs cursor-pointer border-none text-center shadow-lg"
              >
                Apply Amendment
              </button>
              <button 
                type="button" 
                onClick={onCancel} 
                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
});

export default BookingEditModal;
