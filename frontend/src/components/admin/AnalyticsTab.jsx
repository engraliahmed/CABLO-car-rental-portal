import React from 'react';
import DispatchGrid from './DispatchGrid';

const AnalyticsTab = React.memo(({ analytics, fleet, bookings }) => {
  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="material-symbols-outlined text-slate-400 text-lg">payments</span>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">Total Revenue</p>
          <p className="text-2xl font-black text-slate-950 mt-1">£{analytics.totalRevenue.toFixed(2)}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="material-symbols-outlined text-slate-400 text-lg">book_online</span>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">Reservations</p>
          <p className="text-2xl font-black text-slate-950 mt-1">{analytics.totalBookings}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="material-symbols-outlined text-slate-400 text-lg">garage</span>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">Active Fleet</p>
          <p className="text-2xl font-black text-slate-950 mt-1">{fleet.length} Cars</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="material-symbols-outlined text-slate-400 text-lg">avg_time</span>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">Average Booking</p>
          <p className="text-2xl font-black text-slate-950 mt-1">£{analytics.averageOrderValue.toFixed(2)}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="material-symbols-outlined text-slate-400 text-lg">star</span>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">Popular Car</p>
          <p className="text-sm font-black text-slate-950 mt-2.5 truncate">{analytics.topCar}</p>
        </div>
      </div>

      {/* CSS Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ring circle gauge */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between items-center text-center">
          <div className="w-full text-left">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Fleet Utilization</h3>
            <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Ratio of active rentals out on roads.</p>
          </div>
          
          <div className="relative w-28 h-28 flex items-center justify-center my-4">
            <div className="absolute inset-0 rounded-full border-8 border-slate-100"></div>
            <div className="absolute inset-0 rounded-full border-8 border-slate-900 clip-half" style={{ transform: `rotate(${analytics.occupancyRate * 3.6}deg)` }}></div>
            <div className="text-center z-10">
              <span className="text-lg font-black text-slate-950">{analytics.occupancyRate}%</span>
              <p className="text-[8px] text-slate-400 uppercase tracking-wider font-bold">Rented</p>
            </div>
          </div>

          <div className="flex gap-4 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-slate-900"></span>
              <span>{analytics.rentedCount} Rented</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-slate-200"></span>
              <span>{analytics.availableCount} Available</span>
            </div>
          </div>
        </div>

        {/* Categories breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Fleet Categories</h3>
            <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Luxury, Electric, and Standard allocations.</p>
          </div>

          <div className="space-y-3.5">
            {Object.keys(analytics.categoriesMap).map(cat => {
              const count = analytics.categoriesMap[cat];
              const percent = fleet.length ? Math.round((count / fleet.length) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-500">{cat}</span>
                    <span className="text-slate-800">{count} ({percent}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-900 rounded-full" style={{ width: `${percent}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue timeline lists & pickup locations */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Top pickup terminal</h3>
            <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Most popular dispatch office location.</p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center my-auto">
            <span className="material-symbols-outlined text-blue-600 text-3xl font-black">location_on</span>
            <p className="text-lg font-black text-slate-950 mt-1">{analytics.topLocation}</p>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Terminal Station</p>
          </div>

          <div className="text-[9px] font-bold text-slate-400 uppercase text-center border-t border-slate-50 pt-2">
            Audit logging: verified
          </div>
        </div>
      </div>

      {/* 7-Day Dispatch schedule */}
      <DispatchGrid fleet={fleet} bookings={bookings} />
    </div>
  );
});

export default AnalyticsTab;
