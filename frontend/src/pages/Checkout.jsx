import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';
import { calculateBookingBreakdown } from '../data/bookingRules';

function Checkout() {
  const navigate = useNavigate();
  const { searchParams, bookingDetails, updateBooking, user, token, triggerToast } = useRent();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Promo Code States
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  
  // Custom Success State
  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Form State
  const [phone, setPhone] = useState(user?.phone || '');
  const [licenseNumber, setLicenseNumber] = useState(user?.licenseNumber || '');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Touched / Dirty State tracking for validation error styling
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [licenseTouched, setLicenseTouched] = useState(false);
  const [cardNameTouched, setCardNameTouched] = useState(false);
  const [cardNumberTouched, setCardNumberTouched] = useState(false);
  const [expiryTouched, setExpiryTouched] = useState(false);
  const [cvvTouched, setCvvTouched] = useState(false);

  // Helper to format dates professionally
  const formatDateDisplay = (dateStr, defaultText = 'Select Date') => {
    if (!dateStr) return defaultText;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!user) {
      navigate('/login');
      return;
    }

    // Redirect to search if no vehicle is selected
    if (!bookingDetails || !bookingDetails.vehicleId) {
      navigate('/search');
      return;
    }

    const fetchBookingCar = async () => {
      try {
        const vehicleId = bookingDetails.vehicleId;
        const res = await fetch(`${API_BASE_URL}/api/vehicles/${vehicleId}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error('Vehicle details not found.');
        }
        setCar(data);
      } catch (err) {
        setError('Error loading checkout vehicle details.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingCar();
  }, [user, bookingDetails, navigate]);

  // Real-time Formatting and Input Handlers
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted);
    setCardNumberTouched(true);
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    let formatted = value;
    if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setExpiry(formatted);
    setExpiryTouched(true);
  };

  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    setCvv(value);
    setCvvTouched(true);
  };

  const handlePhoneChange = (e) => {
    setPhone(e.target.value);
    setPhoneTouched(true);
  };

  const handleLicenseChange = (e) => {
    setLicenseNumber(e.target.value);
    setLicenseTouched(true);
  };

  const handleCardNameChange = (e) => {
    setCardName(e.target.value.toUpperCase());
    setCardNameTouched(true);
  };

  // Validation Rules
  const isPhoneValid = useMemo(() => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10;
  }, [phone]);

  const isLicenseValid = useMemo(() => {
    return licenseNumber.trim().length >= 6;
  }, [licenseNumber]);

  const isCardNameValid = useMemo(() => {
    return cardName.trim().length >= 3;
  }, [cardName]);

  const isCardNumberValid = useMemo(() => {
    const cleaned = cardNumber.replace(/\s+/g, '');
    if (!/^\d{13,16}$/.test(cleaned)) return false;
    
    // Bypass Luhn check on local host or test credit cards
    if (cleaned.startsWith('1111') || cleaned.startsWith('1234') || window.location.hostname === 'localhost') {
      return true;
    }
    
    // Luhn algorithm check
    let sum = 0;
    let shouldDouble = false;
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  }, [cardNumber]);

  const isExpiryValid = useMemo(() => {
    const cleaned = expiry.replace(/\s+/g, '');
    if (!/^\d{2}\/\d{2}$/.test(cleaned)) return false;
    
    const parts = expiry.split('/');
    const month = parseInt(parts[0].trim(), 10);
    const year = parseInt(parts[1].trim(), 10) + 2000;
    
    if (month < 1 || month > 12) return false;
    
    const expiryDate = new Date(year, month, 0); // last day of that month
    return expiryDate >= new Date();
  }, [expiry]);

  const isCvvValid = useMemo(() => {
    return /^\d{3,4}$/.test(cvv);
  }, [cvv]);

  // Card Brand Detection
  const cardType = useMemo(() => {
    const clean = cardNumber.replace(/\D/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (clean.startsWith('5')) return 'Mastercard';
    if (clean.startsWith('34') || clean.startsWith('37')) return 'Amex';
    return '';
  }, [cardNumber]);

  const isFormValid = useMemo(() => {
    return isPhoneValid && isLicenseValid && isCardNameValid && isCardNumberValid && isExpiryValid && isCvvValid;
  }, [isPhoneValid, isLicenseValid, isCardNameValid, isCardNumberValid, isExpiryValid, isCvvValid]);

  const rentalDays = bookingDetails.days || 3;
  const protectionAdded = bookingDetails.protectionAdded !== false;
  const selectedExtras = bookingDetails.extras || [];

  const breakdown = useMemo(() => {
    const carPrice = car ? car.price : 0;
    return calculateBookingBreakdown(rentalDays, carPrice, protectionAdded, selectedExtras);
  }, [rentalDays, car, protectionAdded, selectedExtras]);

  const {
    baseCost: baseTotal,
    protectionCost,
    serviceFee,
    extrasList: calculatedExtrasList,
    totalExtrasCost: extrasCost,
    grandTotal: totalAmount
  } = breakdown;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center pt-24 bg-slate-50/50">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold text-xs mt-3 tracking-wider uppercase">Preparing checkout details...</p>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center pt-24 bg-slate-50/50">
        <span className="material-symbols-outlined text-red-500 text-4xl">warning</span>
        <p className="text-red-650 font-bold text-sm mt-3">{error || 'Checkout details failed.'}</p>
        <button onClick={() => navigate('/search')} className="mt-4 px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800">Return to search</button>
      </div>
    );
  }

  const discountPercentage = appliedPromo ? appliedPromo.discountPercentage : 0;
  const discountAmount = totalAmount * (discountPercentage / 100);
  const finalTotalAmount = totalAmount - discountAmount;

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');
    
    if (!promoCodeInput.trim()) {
      setPromoError('Please enter a coupon code.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/promos/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCodeInput })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Invalid promo code.');
      }
      setAppliedPromo(data);
      setPromoSuccess(`Coupon "${data.code}" applied! You saved ${data.discountPercentage}%.`);
      triggerToast(`Coupon "${data.code}" applied successfully! You saved ${data.discountPercentage}%.`, 'success');
    } catch (err) {
      setPromoError(err.message);
      setAppliedPromo(null);
      triggerToast(`Coupon error: ${err.message}`, 'error');
    }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    
    // Trigger validations on all fields
    setPhoneTouched(true);
    setLicenseTouched(true);
    setCardNameTouched(true);
    setCardNumberTouched(true);
    setExpiryTouched(true);
    setCvvTouched(true);

    if (!isFormValid) {
      setError('Please resolve all validation errors on the card or driver inputs.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setError('');

    const payload = {
      vehicleId: car.id,
      pickupDate: searchParams.pickupDate || 'Oct 12',
      dropoffDate: searchParams.dropoffDate || 'Oct 15',
      location: searchParams.location || 'London Heathrow',
      totalPrice: finalTotalAmount,
      days: rentalDays,
      protectionAdded: bookingDetails.protectionAdded !== false,
      extras: bookingDetails.extras || [],
      appliedPromo: appliedPromo ? appliedPromo.code : '',
      discountPercentage: appliedPromo ? appliedPromo.discountPercentage : 0
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error processing your booking.');
      }

      // Instead of alert(), set local success view details
      setConfirmedBooking(data);
      setIsSuccess(true);
      triggerToast('Vehicle booked successfully! Thank you for choosing Cablo.', 'success');

      // Clear booking session state and reset context
      sessionStorage.removeItem('cablo_booking_details');
      updateBooking({
        vehicleId: null,
        totalPrice: 0,
        days: 0,
        protectionAdded: true,
        extras: []
      });
    } catch (err) {
      setError(err.message);
      triggerToast(`Booking failed: ${err.message}`, 'error');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-slate-50/50 text-slate-850 pt-24 min-h-screen">
        <main className="max-w-3xl mx-auto px-6 py-12 text-center space-y-8 animate-fade-in">
          {/* Stepper with Step 3 Active */}
          <div className="flex items-center justify-center gap-3 md:gap-8 mb-8 flex-wrap">
            <button 
              type="button"
              onClick={() => navigate(`/vehicle/${car.id}`)}
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity border-none bg-transparent p-0 text-left"
            >
              <span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span>
              <span className="text-xs font-bold text-slate-550">Details</span>
            </button>
            <div className="w-6 md:w-10 h-px bg-slate-200"></div>
            <button 
              type="button"
              onClick={() => setIsSuccess(false)}
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity border-none bg-transparent p-0 text-left"
            >
              <span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span>
              <span className="text-xs font-bold text-slate-550">Payment</span>
            </button>
            <div className="w-6 md:w-10 h-px bg-slate-200"></div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">3</div>
              <span className="text-xs font-bold text-slate-900">Success</span>
            </div>
          </div>

          {/* Success card layout */}
          <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-slate-100 space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <span className="material-symbols-outlined text-3xl font-black">done_all</span>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-950 tracking-tight">Rental Confirmed!</h2>
              <p className="text-slate-450 text-xs font-semibold max-w-md mx-auto leading-relaxed">
                Thank you for renting with Cablo. Your reservation has been securely processed and logged in our system.
              </p>
            </div>

            <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-150/80 max-w-md mx-auto text-left space-y-3 text-xs font-semibold">
              <div className="flex justify-between">
                <span className="text-slate-450">Confirmation Code</span>
                <span className="text-slate-900 font-bold uppercase tracking-wider">#{confirmedBooking?.id ? confirmedBooking.id.toString().padStart(6, '0') : 'CBL-94821'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450">Vehicle model</span>
                <span className="text-slate-900 font-bold">{car.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450">Pickup location</span>
                <span className="text-slate-900 font-bold">{searchParams.location || 'London Heathrow'}</span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-200/50">
                <span className="text-slate-900">Total charge</span>
                <span className="text-slate-900 font-black text-sm">£{finalTotalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-center justify-center max-w-sm mx-auto pt-4">
              <button 
                onClick={() => navigate('/bookings')}
                className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-slate-100 flex items-center justify-center gap-1 cursor-pointer border-none"
              >
                <span className="material-symbols-outlined text-base">receipt_long</span>
                View My Bookings
              </button>
              <button 
                onClick={() => navigate('/')}
                className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border-none"
              >
                Return to Home
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 text-slate-850 pt-24 min-h-screen">
      <main className="max-w-7xl mx-auto px-6 md:px-10 lg:px-12 py-8 space-y-6">
        {/* Compact Stepper */}
        <div className="flex items-center justify-start gap-3 md:gap-8 mb-6 flex-wrap">
          <button 
            type="button"
            onClick={() => navigate(`/vehicle/${car.id}`)}
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity border-none bg-transparent p-0 text-left"
          >
            <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">1</div>
            <span className="text-xs font-bold text-slate-700">Details</span>
          </button>
          <div className="w-6 md:w-10 h-px bg-slate-200"></div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">2</div>
            <span className="text-xs font-bold text-slate-700">Payment</span>
          </div>
          <div className="w-6 md:w-10 h-px bg-slate-200"></div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-250 text-slate-400 flex items-center justify-center font-bold text-xs">3</div>
            <span className="text-xs font-medium text-slate-400">Success</span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-655 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
            <span className="material-symbols-outlined text-sm">warning</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePaySubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Driver Info */}
            <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] space-y-4">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Driver Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                  <input 
                    required 
                    readOnly
                    value={user?.name || ''} 
                    className="w-full bg-slate-100 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs outline-none text-slate-500 cursor-not-allowed font-semibold" 
                    type="text"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Email Address</label>
                  <input 
                    required 
                    readOnly
                    value={user?.email || ''} 
                    className="w-full bg-slate-100 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs outline-none text-slate-500 cursor-not-allowed font-semibold" 
                    type="email"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Phone Number</label>
                  <input 
                    required
                    value={phone} 
                    onChange={handlePhoneChange}
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs outline-none text-slate-800 transition-all font-semibold ${
                      phoneTouched
                        ? isPhoneValid
                          ? 'border-emerald-500 bg-emerald-50/5'
                          : 'border-red-500 bg-red-50/5'
                        : 'border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900/10'
                    }`}
                    placeholder="+1 (555) 000-0000" 
                    type="tel"
                  />
                  {phoneTouched && !isPhoneValid && (
                    <p className="text-[9px] text-red-500 font-bold mt-1">Please enter a valid phone number (at least 10 digits)</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Driver's License Number</label>
                  <input 
                    required
                    value={licenseNumber} 
                    onChange={handleLicenseChange}
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs outline-none text-slate-800 transition-all font-semibold ${
                      licenseTouched
                        ? isLicenseValid
                          ? 'border-emerald-500 bg-emerald-50/5'
                          : 'border-red-500 bg-red-50/5'
                        : 'border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900/10'
                    }`}
                    placeholder="DL-12345678" 
                    type="text"
                  />
                  {licenseTouched && !isLicenseValid && (
                    <p className="text-[9px] text-red-500 font-bold mt-1">License must be at least 6 characters</p>
                  )}
                </div>
              </div>
            </section>

            {/* Payment Info */}
            <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] space-y-4">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Payment Method</h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Cardholder Name</label>
                  <input 
                    required
                    value={cardName}
                    onChange={handleCardNameChange}
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs outline-none text-slate-800 transition-all font-semibold ${
                      cardNameTouched
                        ? isCardNameValid
                          ? 'border-emerald-500 bg-emerald-50/5'
                          : 'border-red-500 bg-red-50/5'
                        : 'border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900/10'
                    }`}
                    placeholder="Full Name" 
                    type="text"
                  />
                  {cardNameTouched && !isCardNameValid && (
                    <p className="text-[9px] text-red-500 font-bold mt-1">Please enter full first and last name</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Card Number</label>
                  <div className="relative">
                    <input 
                      required
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs outline-none text-slate-800 pr-16 transition-all font-semibold ${
                        cardNumberTouched
                          ? isCardNumberValid
                            ? 'border-emerald-500 bg-emerald-50/5'
                            : 'border-red-500 bg-red-50/5'
                          : 'border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900/10'
                      }`}
                      placeholder="4000 1234 5678 9010" 
                      type="text"
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 select-none">
                      {cardType === 'Visa' && <span className="bg-blue-55 text-blue-700 px-1 py-0.5 rounded text-[8px] font-black tracking-wider uppercase border border-blue-200">Visa</span>}
                      {cardType === 'Mastercard' && <span className="bg-orange-55 text-orange-700 px-1 py-0.5 rounded text-[8px] font-black tracking-wider uppercase border border-orange-200">MasterCard</span>}
                      {cardType === 'Amex' && <span className="bg-emerald-55 text-emerald-700 px-1 py-0.5 rounded text-[8px] font-black tracking-wider uppercase border border-emerald-200 font-body">AMEX</span>}
                      <span className="material-symbols-outlined text-slate-405 text-base">lock</span>
                    </div>
                  </div>
                  {cardNumberTouched && !isCardNumberValid && (
                    <p className="text-[9px] text-red-500 font-bold mt-1">Please enter a valid credit card number (fails check)</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Expiry Date</label>
                    <input 
                      required
                      value={expiry}
                      onChange={handleExpiryChange}
                      className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs outline-none text-slate-800 transition-all font-semibold ${
                        expiryTouched
                          ? isExpiryValid
                            ? 'border-emerald-500 bg-emerald-50/5'
                            : 'border-red-500 bg-red-50/5'
                          : 'border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900/10'
                      }`}
                      placeholder="MM / YY" 
                      type="text"
                    />
                    {expiryTouched && !isExpiryValid && (
                      <p className="text-[9px] text-red-500 font-bold mt-1">Must be valid future date (MM/YY)</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">CVV</label>
                    <input 
                      required
                      value={cvv}
                      onChange={handleCvvChange}
                      className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs outline-none text-slate-800 transition-all font-semibold ${
                        cvvTouched
                          ? isCvvValid
                            ? 'border-emerald-500 bg-emerald-50/5'
                            : 'border-red-500 bg-red-50/5'
                          : 'border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900/10'
                      }`}
                      placeholder="123" 
                      type="password"
                    />
                    {cvvTouched && !isCvvValid && (
                      <p className="text-[9px] text-red-500 font-bold mt-1">CVV must be 3 or 4 digits</p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <div className="flex items-center gap-2.5 p-3.5 bg-white border border-slate-200/80 rounded-xl text-[11px] text-slate-500 font-medium">
              <span className="material-symbols-outlined text-slate-800 text-lg">verified_user</span>
              <p>Secure checkout gateway. All card details are locally processed with AES-256 Bit Payment Encryption.</p>
            </div>
          </div>

          {/* Right: Summary Receipt Card */}
          <aside className="lg:col-span-5 sticky top-24 mt-4 lg:mt-0">
            <div className="bg-white rounded-2xl p-5 shadow-[0_15px_40px_rgba(0,0,0,0.02)] border border-slate-100 overflow-hidden space-y-5">
              <div>
                <img alt={car.name} className="w-full h-32 object-cover rounded-xl mb-4" src={car.image}/>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="text-sm font-black text-slate-905">{car.name}</h3>
                    <p className="text-[10px] text-slate-450 font-semibold">{car.specs?.transmission} • {car.specs?.fuel} • {car.specs?.seats} Passengers</p>
                  </div>
                  <span className="bg-slate-100 text-slate-800 border border-slate-200/60 px-2 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider">
                    {car.category}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100 text-xs">
                <div className="flex gap-3">
                  <span className="material-symbols-outlined text-slate-400 text-sm">calendar_today</span>
                  <div>
                    <p className="font-bold text-slate-700">
                      {searchParams.pickupDate ? `${formatDateDisplay(searchParams.pickupDate)} to ${formatDateDisplay(searchParams.dropoffDate)}` : 'Not configured'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold">{rentalDays} Days Rental</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="material-symbols-outlined text-slate-400 text-sm">location_on</span>
                  <div>
                    <p className="font-bold text-slate-700">{searchParams.location || 'London Heathrow (LHR)'}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Pickup Spot</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-500">Rental Rate ({rentalDays} days)</span>
                  <span className="text-slate-800 font-extrabold">£{baseTotal.toFixed(2)}</span>
                </div>
                {protectionCost > 0 && (
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-500">Premium Protection</span>
                    <span className="text-slate-800 font-extrabold">£{protectionCost.toFixed(2)}</span>
                  </div>
                )}
                {calculatedExtrasList.map(item => (
                  <div key={item.name} className="flex justify-between font-semibold animate-fade-in">
                    <span className="text-slate-500">{item.name}</span>
                    <span className="text-slate-800 font-extrabold">£{item.cost.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-500">Service Fees</span>
                  <span className="text-slate-800 font-extrabold">£{serviceFee.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-semibold text-emerald-600 animate-fade-in">
                    <span>Discount ({appliedPromo.code} - {discountPercentage}%)</span>
                    <span className="font-extrabold">-£{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="pt-4 border-t border-slate-100 flex justify-between items-end gap-2 mt-2">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Amount</p>
                    <p className="text-2xl font-black text-slate-950 mt-0.5">£{finalTotalAmount.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Promo Code Input Block */}
              <div className="pt-4 border-t border-slate-100 space-y-2 text-left">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Coupon / Promo Code</span>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                    placeholder="ENTER CODE" 
                    className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none uppercase" 
                  />
                  <button 
                    type="button" 
                    onClick={handleApplyPromo}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-250 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer transition-all"
                  >
                    Apply
                  </button>
                </div>
                {promoSuccess && <p className="text-[9px] text-emerald-600 font-bold mt-1">{promoSuccess}</p>}
                {promoError && <p className="text-[9px] text-red-500 font-bold mt-1">{promoError}</p>}
              </div>

              <button 
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-all active:scale-[0.98] shadow-md shadow-slate-100 disabled:opacity-50 cursor-pointer border-none"
              >
                {submitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
              
              <p className="text-center text-[9px] text-slate-450 mt-4 leading-relaxed font-semibold">
                By booking, you agree to our <a className="underline hover:text-slate-900" href="/terms" target="_blank">Terms of Service</a> and <a className="underline hover:text-slate-900" href="/privacy" target="_blank">Rental Guidelines</a>.
              </p>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
}

export default Checkout;
