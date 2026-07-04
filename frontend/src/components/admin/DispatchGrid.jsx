import React, { useMemo, useCallback } from 'react';

const DispatchGrid = React.memo(({ fleet, bookings }) => {
  const daysList = useMemo(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  const getActiveBookingForCarOnDay = useCallback((carId, dayDate) => {
    return bookings.find(b => {
      // Handle both populating methods (object reference vs raw ID)
      const carDbId = b.vehicle?._id || b.vehicle?.id || b.vehicle;
      if (b.status !== 'confirmed' || carDbId !== carId) return false;
      
      const pDate = new Date(b.pickupDate);
      const dDate = new Date(b.dropoffDate);
      if (isNaN(pDate.getTime()) || isNaN(dDate.getTime())) return false;
      
      const check = new Date(dayDate.getTime());
      check.setHours(0, 0, 0, 0);
      pDate.setHours(0, 0, 0, 0);
      dDate.setHours(0, 0, 0, 0);
      
      return check >= pDate && check <= dDate;
    });
  }, [bookings]);

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4 text-left">
      <div>
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">7-Day Vehicle Dispatch Schedule</h3>
        <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Real-time scheduling allocations for all fleet vehicles.</p>
      </div>

      <div className="overflow-x-auto border border-slate-150/45 rounded-2xl">
        <table className="w-full text-left border-collapse text-[10px] font-semibold">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-150/45">
              <th className="p-3 text-slate-500 font-black uppercase tracking-wider min-w-[120px]">Vehicle</th>
              {daysList.map(d => (
                <th key={d.toISOString()} className="p-3 text-center border-l border-slate-150/45 min-w-[80px]">
                  <div className="font-extrabold text-[10px] text-slate-800">
                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                  <div className="text-[8px] text-slate-400 mt-0.5 font-mono">
                    {d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fleet.map(car => (
              <tr key={car.id} className="hover:bg-slate-50/20">
                <td className="p-3 font-extrabold text-slate-900 bg-slate-50/20">{car.name}</td>
                {daysList.map(d => {
                  const b = getActiveBookingForCarOnDay(car._id, d);
                  return (
                    <td key={d.toISOString()} className="p-2 border-l border-slate-100 text-center align-middle">
                      {b ? (
                        <div className="px-2 py-1 rounded bg-slate-900 text-white font-bold text-[8px] truncate leading-none" title={`Rented to ${b.user?.name || 'Client'}`}>
                          {b.user?.name || 'Rented'}
                        </div>
                      ) : (
                        <div className="text-slate-305 font-black text-center text-xs select-none">
                          •
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {fleet.length === 0 && (
              <tr>
                <td colSpan="8" className="p-8 text-center text-slate-400 font-semibold">No fleet vehicles available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});

export default DispatchGrid;
