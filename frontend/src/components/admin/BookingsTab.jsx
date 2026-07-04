import React, { useState, useMemo } from 'react';
import BookingEditModal from './BookingEditModal';

const BookingsTab = React.memo(({ bookings, fleet, onStatusToggle, onEditBooking, onDeleteBooking, onExportCSV, editingBooking, onBookingEditSubmit, onCancelEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeLogBookingId, setActiveLogBookingId] = useState(null);

  // Filter Bookings by search input & status
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchSearch = 
        (b.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.vehicle?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        b._id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [bookings, searchTerm, statusFilter]);

  const handleExport = () => {
    const dataRows = filteredBookings.map(b => ({
      BookingID: b._id,
      Client: b.user?.name || 'Guest',
      Email: b.user?.email || 'N/A',
      Vehicle: b.vehicle?.name || 'Deleted Car',
      PickupDate: b.pickupDate,
      ReturnDate: b.dropoffDate,
      TotalCost: `£${b.totalPrice.toFixed(2)}`,
      Status: b.status
    }));
    onExportCSV(dataRows, `reservations-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const getStatusBadgeClasses = (status, pendingChange) => {
    if (pendingChange && pendingChange.paymentStatus === 'pending') {
      return 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse';
    }
    switch (status) {
      case 'confirmed': return 'bg-emerald-50 text-emerald-700 border-emerald-150';
      case 'pending': return 'bg-blue-50 text-blue-700 border-blue-150';
      case 'cancelled': return 'bg-red-50 text-red-655 border-red-150';
      default: return 'bg-slate-100 text-slate-600 border-slate-205';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      
      {/* Search & Export Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input 
            type="text" 
            placeholder="Search bookings, clients, or vehicles..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-80 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" 
          />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-850 outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending Admin</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <button 
          onClick={handleExport}
          className="w-full sm:w-auto px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Export filtered CSV
        </button>
      </div>

      {/* Bookings Logs Data Grid */}
      <div className="bg-white border border-slate-100 shadow-xs rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-semibold">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] tracking-wider uppercase font-black">
                <th className="p-4">Booking Details</th>
                <th className="p-4">Client Contact</th>
                <th className="p-4">Vehicle</th>
                <th className="p-4">Rental Duration</th>
                <th className="p-4">Invoice Cost</th>
                <th className="p-4">Status Check</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredBookings.map(b => (
                <React.Fragment key={b._id}>
                  <tr className="hover:bg-slate-50/20">
                    <td className="p-4">
                      <div className="font-extrabold text-slate-900 truncate max-w-[120px]" title={b._id}>
                        {b._id.toUpperCase()}
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                        Created {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-extrabold text-slate-800">{b.user?.name || 'Guest User'}</div>
                      <span className="text-[10px] text-slate-450 leading-none">{b.user?.email || 'No email'}</span>
                    </td>
                    <td className="p-4">
                      <div className="font-extrabold text-slate-800">{b.vehicle?.name || 'Deleted Vehicle'}</div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{b.location} Pickup</span>
                    </td>
                    <td className="p-4">
                      <div className="font-extrabold text-slate-800">{b.days} Days</div>
                      <span className="text-[9px] text-slate-400 font-mono tracking-tighter">
                        {b.pickupDate} $\rightarrow$ {b.dropoffDate}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-extrabold text-slate-900 text-sm">£{b.totalPrice.toFixed(2)}</div>
                      {b.pendingChange && b.pendingChange.paymentStatus === 'pending' && (
                        <span className="text-[8px] font-black text-amber-600 bg-amber-50 rounded px-1 py-0.5 leading-none">
                          Diff Due: £{b.pendingChange.additionalAmount.toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`px-2 py-0.5 rounded-md border text-[9px] font-black uppercase ${getStatusBadgeClasses(b.status, b.pendingChange)}`}>
                          {b.pendingChange && b.pendingChange.paymentStatus === 'pending' ? 'Invoice Pending' : b.status}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* Toggle Status Confirmation (Only if booking is pending or confirmed) */}
                        {b.status !== 'cancelled' && (
                          <button 
                            onClick={() => onStatusToggle(b._id, b.status === 'confirmed' ? 'pending' : 'confirmed')}
                            className="p-2 hover:bg-slate-50 rounded-xl text-slate-600 cursor-pointer border-none bg-transparent"
                            title={b.status === 'confirmed' ? 'Demote to Pending' : 'Confirm & Mark Paid'}
                          >
                            <span className="material-symbols-outlined text-sm font-bold">
                              {b.status === 'confirmed' ? 'undo' : 'check'}
                            </span>
                          </button>
                        )}

                        <button 
                          onClick={() => onEditBooking(b)} 
                          className="p-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer bg-white"
                          title="Modify Contract / Dates"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">edit</span>
                        </button>
                        
                        <button 
                          onClick={() => setActiveLogBookingId(activeLogBookingId === b._id ? null : b._id)} 
                          className="p-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer bg-white"
                          title="Audit Trail Details"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">history</span>
                        </button>

                        <button 
                          onClick={() => onDeleteBooking(b._id)} 
                          className="p-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl text-red-655 cursor-pointer"
                          title="Permanently Purge"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Audit Trail Inner Details Row */}
                  {activeLogBookingId === b._id && (
                    <tr className="bg-slate-50/45">
                      <td colSpan="7" className="p-4 text-left">
                        <div className="space-y-3.5 max-w-4xl">
                          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Booking Change Audit Logs ({b.auditLogs?.length || 0} entries)</h4>
                          
                          <div className="space-y-2">
                            {b.auditLogs && b.auditLogs.length > 0 ? (
                              b.auditLogs.map((log, idx) => (
                                <div key={log._id || idx} className="p-3 bg-white border border-slate-100 rounded-xl space-y-1">
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className="font-extrabold text-slate-800">{log.action.toUpperCase()}</span>
                                    <span className="text-slate-400 font-bold">{new Date(log.timestamp).toLocaleString()}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{log.details}</p>
                                  {log.reason && (
                                    <p className="text-[9px] text-slate-400 font-semibold italic">Reason: {log.reason}</p>
                                  )}
                                </div>
                              ))
                            ) : (
                              <p className="text-[10px] text-slate-400 font-bold italic py-2">No modification entries exist for this booking contract.</p>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-12 text-center text-slate-400 font-bold">No reservations match the filter criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal Popup */}
      {editingBooking && (
        <BookingEditModal 
          booking={editingBooking} 
          fleet={fleet} 
          onSubmit={onBookingEditSubmit} 
          onCancel={onCancelEdit} 
        />
      )}
      
    </div>
  );
});

export default BookingsTab;
