export const PROTECTION_COST = 45;
export const SERVICE_FEE = 22.50;
export const STANDARD_DEDUCTIBLE = 250;

export const EXTRAS_OPTIONS = [
  { name: 'GPS Navigation', price: 10, type: 'per_day', desc: 'Precision route planning with offline support.' },
  { name: 'Child Safety Seat', price: 15, type: 'fixed', desc: 'ISOFIX secure seats suitable for toddler safety.' },
  { name: 'Unlimited Wi-Fi', price: 8, type: 'per_day', desc: '4G LTE high-speed cellular hotspots.' },
  { name: 'Full Fuel Tank', price: 75, type: 'fixed', desc: 'Return empty without refuel penalties.' },
  { name: 'Elite Roadside Assistance', price: 5, type: 'per_day', desc: 'Tire changes, lockout support, recovery towing.' }
];

/**
 * Calculates complete pricing breakdown for bookings and receipts
 * @param {number} rentalDays 
 * @param {number} vehiclePrice 
 * @param {boolean} protectionAdded 
 * @param {Array<string>} selectedExtras 
 */
export const calculateBookingBreakdown = (rentalDays, vehiclePrice, protectionAdded, selectedExtras = []) => {
  const baseCost = rentalDays * vehiclePrice;
  const protectionCost = protectionAdded ? PROTECTION_COST : 0;
  const serviceFee = SERVICE_FEE;

  // Dynamic Extras list
  const extrasList = selectedExtras.map(extName => {
    const match = EXTRAS_OPTIONS.find(o => o.name === extName);
    let price = 0;
    let type = 'fixed';
    if (match) {
      price = match.price;
      type = match.type;
    } else {
      // Fallback in case of mismatch
      if (extName === 'GPS Navigation') { price = 10; type = 'per_day'; }
      else if (extName === 'Child Safety Seat') { price = 15; type = 'fixed'; }
      else if (extName === 'Unlimited Wi-Fi') { price = 8; type = 'per_day'; }
      else if (extName === 'Full Fuel Tank') { price = 75; type = 'fixed'; }
      else if (extName === 'Elite Roadside Assistance') { price = 5; type = 'per_day'; }
    }
    const cost = type === 'per_day' ? price * rentalDays : price;
    return { name: extName, cost, price, type };
  });

  const totalExtrasCost = extrasList.reduce((sum, item) => sum + item.cost, 0);
  const grandTotal = baseCost + protectionCost + serviceFee + totalExtrasCost;

  // Back-calculate taxes: combined tax rate is 25% (20% VAT + 5% GST)
  const netSubtotal = grandTotal / 1.25;
  const vatAmount = netSubtotal * 0.20;
  const gstAmount = netSubtotal * 0.05;

  return {
    baseCost,
    protectionCost,
    serviceFee,
    extrasList,
    totalExtrasCost,
    grandTotal,
    netSubtotal,
    vatAmount,
    gstAmount
  };
};
