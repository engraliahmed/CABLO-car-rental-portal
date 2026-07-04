import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';
import { calculateBookingBreakdown } from '../data/bookingRules';

const calculateReceiptBreakdown = (booking) => {
  const days = booking.days || 1;
  const vehiclePrice = booking.vehicle?.price || 0;
  const protectionAdded = !!booking.protectionAdded;
  const selectedExtras = booking.extras || [];

  const breakdown = calculateBookingBreakdown(days, vehiclePrice, protectionAdded, selectedExtras);

  // If there's a stored total price from an older/existing booking, we preserve it.
  if (booking.totalPrice && booking.totalPrice !== breakdown.grandTotal) {
    const grandTotal = booking.totalPrice;
    const netSubtotal = grandTotal / 1.25;
    const vatAmount = netSubtotal * 0.20;
    const gstAmount = netSubtotal * 0.05;

    return {
      ...breakdown,
      grandTotal,
      netSubtotal,
      vatAmount,
      gstAmount
    };
  }

  return breakdown;
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, token, triggerToast } = useRent();
  const navigate = useNavigate();

  // Dashboard Tabs State: 'active' | 'history'
  const [activeTab, setActiveTab] = useState('active');

  // Interactive Details Drawer
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Custom Cancellation Modal State
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [isCancellingApi, setIsCancellingApi] = useState(false);

  // Payment Pending Extension Checkout Modal
  const [paymentPendingBooking, setPaymentPendingBooking] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchBookings = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/bookings/my`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch bookings.');
        }
        setBookings(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user, token, navigate]);

  const handleCancelBooking = async () => {
    if (!cancellingBooking) return;
    setIsCancellingApi(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${cancellingBooking._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to cancel booking.');
      }

      // Update local state to show cancelled status
      setBookings(prev => 
         prev.map(b => b._id === cancellingBooking._id ? { ...b, status: 'cancelled' } : b)
      );
      setCancellingBooking(null);
      triggerToast('Your booking has been cancelled successfully.', 'success');
    } catch (err) {
      triggerToast(`Error cancelling booking: ${err.message}`, 'error');
    } finally {
      setIsCancellingApi(false);
    }
  };

  const handleReorder = async (booking) => {
    if (!window.confirm(`Would you like to book the ${booking.vehicle.name} again for the same location (${booking.location})?`)) {
      return;
    }

    try {
      setLoading(true);
      const payload = {
        vehicleId: booking.vehicle.id,
        pickupDate: booking.pickupDate,
        dropoffDate: booking.dropoffDate || 'Oct 15',
        location: booking.location,
        totalPrice: booking.totalPrice,
        days: booking.days,
        protectionAdded: booking.protectionAdded !== false
      };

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
        throw new Error(data.message || 'Failed to process re-booking.');
      }

      // Re-fetch bookings
      const fetchRes = await fetch(`${API_BASE_URL}/api/bookings/my`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const fetchRef = await fetchRes.json();
      if (fetchRes.ok) {
        setBookings(fetchRef);
        setActiveTab('active');
        triggerToast('Booking placed successfully! Welcome back.', 'success');
      }
    } catch (err) {
      triggerToast(`Error re-booking: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = (booking) => {
    const printWindow = window.open('', '_blank', 'width=600,height=800');
    if (!printWindow) {
      triggerToast('Pop-up blocker is preventing invoice window from opening. Please allow popups.', 'error');
      return;
    }

    const {
      baseCost,
      protectionCost,
      serviceFee,
      extrasList,
      grandTotal,
      netSubtotal,
      vatAmount,
      gstAmount
    } = calculateReceiptBreakdown(booking);

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
      JSON.stringify({
        bookingId: booking._id,
        user: user.name,
        car: booking.vehicle.name,
        location: booking.location,
        date: booking.pickupDate,
        amount: `GBP ${grandTotal.toFixed(2)}`
      })
    )}`;

    const extrasRows = extrasList.map(item => `
      <tr>
        <td>${item.name} (${item.type === 'per_day' ? `£${item.price.toFixed(2)}/day` : 'fixed'})</td>
        <td class="val">£${item.cost.toFixed(2)}</td>
      </tr>
    `).join('');

    const protectionRow = booking.protectionAdded ? `
      <tr>
        <td>Premium Protection Plan</td>
        <td class="val">£${protectionCost.toFixed(2)}</td>
      </tr>
    ` : '';

    const damageGuideline = booking.protectionAdded
      ? `<li><strong>Insurance &amp; Damage:</strong> Vehicle is comprehensively insured. Renter is liable for standard deductible excess of &pound;250.00 (WAIVED: Premium Protection Plan active).</li>`
      : `<li><strong>Insurance &amp; Damage:</strong> Vehicle is comprehensively insured. Renter is liable for standard deductible excess of &pound;250.00 in case of collision or damage.</li>`;

    const htmlContent = `
      <html>
        <head>
          <title>Receipt - Cablo Rentals</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; color: #1a202c; padding: 30px; line-height: 1.4; background: #fff; max-width: 500px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h1 { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 24px; font-weight: 900; margin: 0; letter-spacing: -1px; }
            .header p { margin: 3px 0; font-size: 11px; color: #718096; }
            .divider { border-top: 2px dashed #cbd5e0; margin: 15px 0; }
            .details-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            .details-table td { padding: 6px 0; font-size: 12px; }
            .details-table td.label { font-weight: bold; color: #4a5568; }
            .details-table td.val { text-align: right; }
            .total-row { font-size: 16px; font-weight: bold; }
            .qr-sec { text-align: center; margin-top: 30px; }
            .qr-sec img { border: 1px solid #e2e8f0; padding: 8px; border-radius: 8px; }
            .guidelines { font-size: 10px; color: #4a5568; margin-top: 25px; text-align: left; }
            .guidelines h4 { font-weight: bold; margin-bottom: 5px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
            .guidelines ol { padding-left: 15px; margin: 0; }
            .guidelines li { margin-bottom: 4px; }
            .footer-msg { text-align: center; font-size: 10px; color: #a0aec0; margin-top: 25px; }
            @media print {
              body { padding: 15px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>CABLO</h1>
            <p>PREMIUM MOBILITY SOLUTIONS</p>
            <p>London Heathrow Hub Office, UK</p>
            <p>cablo.com | support@cablo.com</p>
          </div>
          
          <div class="divider"></div>
          
          <table class="details-table">
            <tr>
              <td class="label">Invoice Ref:</td>
              <td class="val">#CAB-${booking._id.substring(0, 8).toUpperCase()}</td>
            </tr>
            <tr>
              <td class="label">Date:</td>
              <td class="val">${new Date(booking.createdAt || Date.now()).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td class="label">Driver Name:</td>
              <td class="val">${user.name}</td>
            </tr>
            <tr>
              <td class="label">Pickup Terminal:</td>
              <td class="val">${booking.location}</td>
            </tr>
            <tr>
              <td class="label">Vehicle Class:</td>
              <td class="val">${booking.vehicle.name}</td>
            </tr>
            <tr>
              <td class="label">Rental Period:</td>
              <td class="val">${booking.pickupDate} (${booking.days} Days)</td>
            </tr>
          </table>
          
          <div class="divider"></div>
          
          <table class="details-table">
            <tr>
              <td>Rental Rate (${booking.days} Days @ £${booking.vehicle.price.toFixed(2)}/day)</td>
              <td class="val">£${baseCost.toFixed(2)}</td>
            </tr>
            ${protectionRow}
            ${extrasRows}
            <tr>
              <td>Cablo Service Fees</td>
              <td class="val">£${serviceFee.toFixed(2)}</td>
            </tr>
            <tr style="border-top: 1px dashed #cbd5e0;">
              <td style="padding-top: 8px;">Net Subtotal</td>
              <td class="val" style="padding-top: 8px;">£${netSubtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td>VAT (20.0%)</td>
              <td class="val">£${vatAmount.toFixed(2)}</td>
            </tr>
            <tr>
              <td>GST (5.0%)</td>
              <td class="val">£${gstAmount.toFixed(2)}</td>
            </tr>
            <tr class="total-row" style="border-top: 2px dashed #cbd5e0;">
              <td style="padding-top: 15px;">GRAND TOTAL (Incl. Tax)</td>
              <td class="val" style="padding-top: 15px;">£${grandTotal.toFixed(2)}</td>
            </tr>
          </table>
          
          <div class="divider"></div>
          
          <div class="qr-sec">
            <img src="${qrCodeUrl}" alt="Booking QR" width="110" height="110" />
            <p style="font-size: 9px; color: #718096; margin-top: 8px;">SCAN KEY CABINET TO UNLOCK VEHICLE</p>
          </div>
 
          <div class="guidelines">
            <h4>Guidelines &amp; Rental Conditions</h4>
            <ol>
              <li><strong>Fuel Policy:</strong> Return vehicle with same fuel level to avoid refueling surcharges.</li>
              <li><strong>Credentials:</strong> Driver license and ID must match profile during terminal cabinet check-in.</li>
              <li><strong>Digital Key:</strong> Bluetooth key access is strictly bound to the reserved rental duration.</li>
              <li><strong>Assistance:</strong> Direct road support hotline is available 24/7 at +1 (800) 555-0199.</li>
              ${damageGuideline}
            </ol>
          </div>
          
          <p class="footer-msg">Thank you for driving with Cablo.<br/>Safe travels and enjoy your journey!</p>
          
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background pt-20">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-slate-455 font-bold text-xs mt-4 tracking-widest uppercase">Loading Bookings</p>
      </div>
    );
  }

  // Filter Bookings
  const activeBookings = bookings.filter(b => b.status === 'confirmed');
  const historyBookings = bookings.filter(b => b.status === 'cancelled' || b.status === 'completed');

  const visibleBookings = activeTab === 'active' ? activeBookings : historyBookings;

  return (
    <main className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-16 pt-24 min-h-[85vh] bg-background text-on-surface">
      
      {/* Page Header (Tighter Margins) */}
      <header className="mb-8 border-b border-slate-200/60 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 py-0.5 px-2.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-bold text-[9px] tracking-wider uppercase mb-2">
            Client Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-black text-slate-900 tracking-tight">Your Vehicle Rentals</h1>
          <p className="text-on-surface-variant text-xs mt-0.5 font-medium">Manage active reservations, digital keys, and billing history.</p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex bg-slate-105 p-1 rounded-xl border border-slate-200/40 w-fit">
          <button 
            onClick={() => setActiveTab('active')}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'active' 
                ? 'bg-white text-blue-600 shadow-sm border border-slate-200/35' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Active Bookings
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
              activeTab === 'active' ? 'bg-blue-50 text-blue-600 font-bold' : 'bg-slate-200 text-slate-500'
            }`}>
              {activeBookings.length}
            </span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'history' 
                ? 'bg-white text-blue-600 shadow-sm border border-slate-200/35' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            History &amp; Cancelled
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
              activeTab === 'history' ? 'bg-blue-50 text-blue-600 font-bold' : 'bg-slate-200 text-slate-500'
            }`}>
              {historyBookings.length}
            </span>
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-base">error</span>
          {error}
        </div>
      )}

      {/* Main Grid Layout (Tighter gaps) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Bookings List (Left Column) */}
        <div className="lg:col-span-8 space-y-4">
          {visibleBookings.length === 0 ? (
            <div className="text-center py-12 px-6 bg-white rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-2xl">calendar_today</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Bookings Found</h3>
              <p className="text-slate-450 text-xs max-w-sm mb-4 font-medium leading-relaxed">
                {activeTab === 'active' 
                  ? "You don't have any active vehicle rentals right now. Let's find your perfect ride!"
                  : "You don't have any past or cancelled rental transactions."}
              </p>
              {activeTab === 'active' && (
                <button 
                  onClick={() => navigate('/search')}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Find a Car
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleBookings.map(booking => {
                const vehicle = booking.vehicle;
                if (!vehicle) return null;

                const isConfirmed = booking.status === 'confirmed';
                const isCancelled = booking.status === 'cancelled';

                return (
                  <div 
                    key={booking._id} 
                    className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-slate-300/40 transition-all duration-300 flex flex-col gap-4"
                  >
                    <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between w-full">
                      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center w-full">
                        {/* Vehicle Image (Tighter dimensions) */}
                        <div className="w-full sm:w-36 aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200/40">
                          <img 
                            src={vehicle.image} 
                            alt={vehicle.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        
                        {/* Booking Metadata (Tighter layout) */}
                        <div className="space-y-2 w-full text-left">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-50 border border-slate-200/40 px-2 py-0.5 rounded-md font-body">
                              {vehicle.category}
                            </span>
                            
                            {/* Glowing status tag */}
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              isConfirmed 
                                ? 'bg-green-50 text-green-700 border border-green-150' 
                                : isCancelled 
                                ? 'bg-red-50 text-red-700 border border-red-150'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}>
                              <span className={`w-1 h-1 rounded-full ${
                                isConfirmed ? 'bg-green-500 bg-current' : isCancelled ? 'bg-red-500 bg-current' : 'bg-slate-455'
                              }`}></span>
                              {booking.status}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-lg font-headline font-black text-slate-900 tracking-tight leading-tight">{vehicle.name}</h3>
                            <p className="text-[10px] font-bold text-blue-600 mt-0.5">{vehicle.tagline}</p>
                          </div>
                          
                          {/* Details Grid (Compact gaps) */}
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-500 font-semibold pt-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-slate-400 text-sm">location_on</span>
                              <span className="truncate max-w-[120px]">{booking.location}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-slate-400 text-sm">calendar_today</span>
                              <span>{booking.pickupDate}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-slate-400 text-sm">schedule</span>
                              <span>{booking.days} Days Rental</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-slate-400 text-sm">payments</span>
                              <span className="font-bold text-slate-900">£{booking.totalPrice.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Manage Buttons */}
                      <div className="flex flex-row sm:flex-col gap-1.5 w-full sm:w-auto pt-3.5 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-shrink-0">
                        <button 
                          onClick={() => setSelectedBooking(booking)}
                          className="flex-grow sm:flex-grow-0 text-center px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">receipt_long</span>
                          Manage
                        </button>

                        {isConfirmed && (
                          <button 
                            onClick={() => setCancellingBooking(booking)}
                            className="flex-grow sm:flex-grow-0 text-center px-4 py-2 rounded-xl border border-red-200 text-red-655 hover:bg-red-50 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm font-bold">cancel</span>
                            Cancel
                          </button>
                        )}

                        {isCancelled && (
                          <button 
                            onClick={() => handleReorder(booking)}
                            className="flex-grow sm:flex-grow-0 text-center px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-blue-600/10"
                          >
                            <span className="material-symbols-outlined text-sm font-bold">restart_alt</span>
                            Book Again
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Pending Extension payment alert banner */}
                    {booking.pendingChange && booking.pendingChange.paymentStatus === 'pending' && (
                      <div className="p-4 bg-orange-50/60 border border-orange-100 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-1.5 text-orange-850 font-black text-[10px] uppercase tracking-wider">
                            <span className="material-symbols-outlined text-sm font-bold animate-bounce">warning</span>
                            <span>Extension Balance Due</span>
                          </div>
                          <p className="text-slate-655 text-xs font-semibold leading-relaxed">
                            Your proposed booking change is pending. Please pay the remaining balance of <strong className="text-slate-900">£{booking.pendingChange.additionalAmount.toFixed(2)}</strong> to confirm.
                          </p>
                          <div className="text-[10px] text-slate-450 font-bold">
                            New Dates Requested: <strong className="text-slate-700">{booking.pendingChange.pickupDate} to {booking.pendingChange.dropoffDate} ({booking.pendingChange.days} Days)</strong>
                          </div>
                        </div>
                        <button 
                          onClick={() => setPaymentPendingBooking(booking)}
                          className="px-4.5 py-2.5 bg-orange-655 hover:bg-orange-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex-shrink-0 cursor-pointer border-none"
                        >
                          Pay Balance
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Driver Preparation Checklist (Right Column - Tighter Padding) */}
        <div className="lg:col-span-4 bg-white border border-slate-200/60 rounded-3xl p-5 shadow-sm space-y-5 text-left">
          <div>
            <h3 className="text-base font-bold text-slate-900">Before You Drive</h3>
            <p className="text-slate-450 text-[10px] mt-0.5 font-medium leading-relaxed">Complete these verification steps to unlock your contactless key.</p>
          </div>

          <div className="space-y-3">
            {/* Step 1 */}
            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-150/45">
              <span className="material-symbols-outlined text-green-600 font-bold bg-green-50 border border-green-100 rounded-lg p-1 text-sm">check_circle</span>
              <div>
                <h4 className="text-[11px] font-bold text-slate-800">Identity Verified</h4>
                <p className="text-[9px] text-slate-455 mt-0.5">Government ID matches profile.</p>
              </div>
            </div>
            {/* Step 2 */}
            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-150/45">
              <span className="material-symbols-outlined text-green-600 font-bold bg-green-50 border border-green-100 rounded-lg p-1 text-sm">check_circle</span>
              <div>
                <h4 className="text-[11px] font-bold text-slate-800">License Valid</h4>
                <p className="text-[9px] text-slate-455 mt-0.5">No active restrictions found.</p>
              </div>
            </div>
            {/* Step 3 */}
            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-150/45">
              <span className="material-symbols-outlined text-blue-600 bg-blue-50 border border-blue-100 rounded-lg p-1 text-sm">vpn_key</span>
              <div>
                <h4 className="text-[11px] font-bold text-slate-800">Digital Key Ready</h4>
                <p className="text-[9px] text-slate-455 mt-0.5">Contactless key active in Cablo App.</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3 text-xs">
            <div>
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Roadside Assistance</h4>
              <p className="text-slate-900 font-bold mt-0.5 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-blue-600 text-sm">phone_in_talk</span>
                +1 (800) 555-0199
              </p>
            </div>
            <div>
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Support Office</h4>
              <p className="text-slate-900 font-bold mt-0.5 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-blue-600 text-sm">mail</span>
                support@cablo.com
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Details Drawer / Slide-Over */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={() => setSelectedBooking(null)}></div>
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-slate-200">
              <div className="flex-1 py-5 overflow-y-auto px-5 space-y-5 text-left">
                {/* Drawer Header (Tighter Padding) */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Receipt &amp; Access Panel</span>
                    <h2 className="text-xl font-headline font-black text-slate-900 mt-0.5">Manage Rental</h2>
                  </div>
                  <button 
                    onClick={() => setSelectedBooking(null)}
                    className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                {/* Classic Dotted Receipt Design */}
                <div className="bg-[#fcfdfd] border-2 border-dashed border-slate-300 rounded-2xl p-5 shadow-sm font-mono text-slate-800 text-xs">
                  <div className="text-center space-y-0.5">
                    <h3 className="font-sans font-black text-lg tracking-tight text-slate-900 leading-none">CABLO</h3>
                    <p className="text-[9px] text-slate-455 font-sans uppercase tracking-widest font-bold">Premium Mobility Solutions</p>
                    <p className="text-[8px] text-slate-400 leading-tight">Terminal 3 VIP Lounge, London Heathrow Hub Office, UK</p>
                  </div>

                  <div className="border-t border-dashed border-slate-300 my-3"></div>

                  {/* Receipt Meta */}
                  <table className="w-full text-[10px] leading-relaxed">
                    <tbody>
                      <tr>
                        <td className="font-bold text-slate-500">INVOICE:</td>
                        <td className="text-right font-bold text-slate-950">#CAB-{selectedBooking._id.substring(0, 8).toUpperCase()}</td>
                      </tr>
                      <tr>
                        <td className="font-bold text-slate-500">DATE:</td>
                        <td className="text-right text-slate-750">{new Date(selectedBooking.createdAt || Date.now()).toLocaleDateString()}</td>
                      </tr>
                      <tr>
                        <td className="font-bold text-slate-500">CLIENT:</td>
                        <td className="text-right text-slate-750">{user?.name}</td>
                      </tr>
                      <tr>
                        <td className="font-bold text-slate-500">TERMINAL:</td>
                        <td className="text-right text-slate-750">{selectedBooking.location}</td>
                      </tr>
                      <tr>
                        <td className="font-bold text-slate-500">VEHICLE:</td>
                        <td className="text-right text-slate-750">{selectedBooking.vehicle.name}</td>
                      </tr>
                      <tr>
                        <td className="font-bold text-slate-500">PERIOD:</td>
                        <td className="text-right text-slate-750">{selectedBooking.pickupDate} ({selectedBooking.days} Days)</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="border-t border-dashed border-slate-300 my-3"></div>

                  {/* Pricing Table */}
                  {(() => {
                    const {
                      baseCost,
                      protectionCost,
                      serviceFee,
                      extrasList,
                      grandTotal,
                      netSubtotal,
                      vatAmount,
                      gstAmount
                    } = calculateReceiptBreakdown(selectedBooking);

                    return (
                      <table className="w-full text-[10px] leading-relaxed">
                        <tbody>
                          <tr>
                            <td>Rental Rate ({selectedBooking.days} Days @ £${selectedBooking.vehicle.price.toFixed(2)}/day)</td>
                            <td className="text-right">£{baseCost.toFixed(2)}</td>
                          </tr>
                          {selectedBooking.protectionAdded && (
                            <tr>
                              <td>Premium Protection Plan</td>
                              <td className="text-right">£{protectionCost.toFixed(2)}</td>
                            </tr>
                          )}
                          {extrasList.map(item => (
                            <tr key={item.name}>
                              <td>{item.name} ({item.type === 'per_day' ? `£${item.price.toFixed(2)}/day` : 'fixed'})</td>
                              <td className="text-right">£{item.cost.toFixed(2)}</td>
                            </tr>
                          ))}
                          <tr>
                            <td>Cablo Service Fees</td>
                            <td className="text-right">£{serviceFee.toFixed(2)}</td>
                          </tr>
                          <tr className="border-t border-dashed border-slate-300 pt-1">
                            <td className="pt-1">Net Subtotal</td>
                            <td className="text-right pt-1">£{netSubtotal.toFixed(2)}</td>
                          </tr>
                          <tr>
                            <td>VAT (20.0%)</td>
                            <td className="text-right">£{vatAmount.toFixed(2)}</td>
                          </tr>
                          <tr>
                            <td>GST (5.0%)</td>
                            <td className="text-right">£{gstAmount.toFixed(2)}</td>
                          </tr>
                          <tr className="border-t border-dashed border-slate-300 pt-1.5 font-bold text-slate-900 text-xs">
                            <td className="pt-2">GRAND TOTAL (Incl. Tax)</td>
                            <td className="text-right pt-2">£{grandTotal.toFixed(2)}</td>
                          </tr>
                        </tbody>
                      </table>
                    );
                  })()}

                  <div className="border-t border-dashed border-slate-300 my-3"></div>

                  {/* Genuine QR Code Creator */}
                  <div className="flex flex-col items-center justify-center py-1.5 space-y-2">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                        JSON.stringify({
                          invoice: `CAB-${selectedBooking._id.substring(0, 8).toUpperCase()}`,
                          client: user?.name,
                          vehicle: selectedBooking.vehicle.name,
                          pickup: selectedBooking.pickupDate,
                          terminal: selectedBooking.location,
                          amount: `GBP ${selectedBooking.totalPrice.toFixed(2)}`
                        })
                      )}`} 
                      alt="Genuine Scan Key Barcode" 
                      width="100"
                      height="100"
                      className="border border-slate-200 p-1.5 rounded-lg bg-white shadow-xs"
                    />
                    <span className="text-[8px] text-slate-400 uppercase tracking-widest font-black">SCAN AT LOCKER FOR LOCKBOX DIGITAL KEY</span>
                  </div>

                  <div className="border-t border-dashed border-slate-300 my-3"></div>

                  {/* Guidelines & Terms notes inside drawer receipt */}
                  <div className="text-[8.5px] leading-tight text-slate-500 font-sans space-y-1">
                    <h4 className="font-bold text-slate-700 uppercase tracking-wider">Guidelines &amp; Rental Conditions</h4>
                    <ul className="list-disc pl-3.5 space-y-0.5 font-semibold">
                      <li>Return vehicle with same fuel level to avoid refueling surcharges.</li>
                      <li>Driver license and ID must match profile during check-in.</li>
                      <li>Bluetooth key access is active for the reserved duration only.</li>
                      <li>Road assistance direct hotline available 24/7 at +1 (800) 555-0199.</li>
                      {selectedBooking.protectionAdded ? (
                        <li><strong>Insurance &amp; Damage:</strong> Vehicle is comprehensively insured. Renter is liable for standard deductible excess of £250.00 (WAIVED: Premium Protection Plan active).</li>
                      ) : (
                        <li><strong>Insurance &amp; Damage:</strong> Vehicle is comprehensively insured. Renter is liable for standard deductible excess of £250.00 in case of collision or damage.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex gap-2">
                <button 
                  onClick={() => handlePrintReceipt(selectedBooking)}
                  className="flex-1 py-2.5 text-center rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                  Download PDF
                </button>
                <button 
                  onClick={() => setSelectedBooking(null)}
                  className="flex-1 py-2.5 text-center rounded-xl border border-slate-250 text-slate-700 bg-white hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Styled Cancellation Warning Modal */}
      {cancellingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setCancellingBooking(null)}></div>
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 max-w-sm w-full relative z-10 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-red-600 bg-red-50 border border-red-100 rounded-2xl p-2 text-2xl font-bold">warning</span>
              <div className="text-left">
                <h3 className="text-lg font-headline font-black text-slate-900 leading-tight">Cancel Rental?</h3>
                <p className="text-[10px] text-slate-450 mt-0.5">Please review cancellation terms below.</p>
              </div>
            </div>

            <div className="text-xs text-slate-550 leading-relaxed font-semibold space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-150/40 text-left">
              <p>Are you sure you want to cancel your reservation for the <strong className="text-slate-800">{cancellingBooking.vehicle.name}</strong>?</p>
              <p className="text-slate-550 font-semibold">A full refund of <strong className="text-slate-900">£{cancellingBooking.totalPrice.toFixed(2)}</strong> will be credited back to your corporate account immediately.</p>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleCancelBooking}
                disabled={isCancellingApi}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
              >
                {isCancellingApi ? 'Processing...' : 'Yes, Cancel'}
              </button>
              <button 
                onClick={() => setCancellingBooking(null)}
                disabled={isCancellingApi}
                className="flex-1 py-2.5 border border-slate-250 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
              >
                Keep Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentPendingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setPaymentPendingBooking(null)}></div>
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full relative z-10 shadow-2xl space-y-5 text-left animate-scale-up">
            <div className="flex items-center gap-3 border-b border-slate-105 pb-3">
              <span className="material-symbols-outlined text-orange-655 bg-orange-50 border border-orange-100 rounded-2xl p-2 text-2xl font-bold animate-pulse">credit_card</span>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Secure Checkout Invoice</span>
                <h3 className="text-base font-headline font-black text-slate-900 leading-tight">Pay Extension Balance</h3>
              </div>
            </div>

            <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-150/45 text-xs text-slate-805">
              <div className="flex justify-between font-bold text-slate-500">
                <span>Original Rental Total:</span>
                <span>£{paymentPendingBooking.totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-500">
                <span>New Revised Total:</span>
                <span>£{paymentPendingBooking.pendingChange.totalPrice.toFixed(2)}</span>
              </div>
              <div className="border-t border-dashed border-slate-200 pt-2 flex justify-between items-center text-slate-900 font-extrabold">
                <span>Total Balance Due:</span>
                <span className="font-black text-sm text-orange-600">£{paymentPendingBooking.pendingChange.additionalAmount.toFixed(2)}</span>
              </div>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              setIsProcessingPayment(true);
              try {
                const res = await fetch(`${API_BASE_URL}/api/bookings/${paymentPendingBooking._id}/pay-extension`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${token}`
                  }
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || 'Payment capture failed.');
                
                triggerToast(`Payment of £${paymentPendingBooking.pendingChange.additionalAmount.toFixed(2)} processed successfully! Your booking has been extended.`, 'success');
                setBookings(prev => prev.map(b => b._id === paymentPendingBooking._id ? data : b));
                setPaymentPendingBooking(null);
              } catch (err) {
                triggerToast(`Transaction failed: ${err.message}`, 'error');
              } finally {
                setIsProcessingPayment(false);
              }
            }} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Cardholder Name</label>
                <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" placeholder="John Doe" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Card Details</label>
                <input required type="text" maxLength="19" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" placeholder="•••• •••• •••• ••••" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Expiration Date</label>
                  <input required type="text" maxLength="5" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" placeholder="MM/YY" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Security Code (CVC)</label>
                  <input required type="text" maxLength="4" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none" placeholder="•••" />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  type="submit" 
                  disabled={isProcessingPayment}
                  className="flex-1 py-2.5 bg-orange-655 hover:bg-orange-700 border-none text-white font-bold text-xs rounded-xl shadow-md cursor-pointer text-center disabled:opacity-50"
                >
                  {isProcessingPayment ? 'Authorizing...' : `Pay £${paymentPendingBooking.pendingChange.additionalAmount.toFixed(2)}`}
                </button>
                <button 
                  type="button" 
                  onClick={() => setPaymentPendingBooking(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}
