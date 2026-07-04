import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';

// Import Modular Tab Components
import AnalyticsTab from '../components/admin/AnalyticsTab';
import FleetTab from '../components/admin/FleetTab';
import BookingsTab from '../components/admin/BookingsTab';
import UsersTab from '../components/admin/UsersTab';
import PromosTab from '../components/admin/PromosTab';
import InquiriesTab from '../components/admin/InquiriesTab';

export default function AdminDashboard() {
  const { user, token, logoutUser } = useRent();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('analytics');
  const [fleet, setFleet] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [promos, setPromos] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Add/Edit Vehicle Form State
  const [editingVehicle, setEditingVehicle] = useState(null);

  // Booking Search/Filters & Edit Modal State
  const [editingBooking, setEditingBooking] = useState(null);

  // User Search & Edit Modal State
  const [editingUser, setEditingUser] = useState(null);

  // Promo Code Form State
  const [editingPromo, setEditingPromo] = useState(null);

  const handleLogout = useCallback(() => {
    logoutUser();
    navigate('/');
  }, [logoutUser, navigate]);

  const headers = useMemo(() => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }), [token]);

  const fetchAllAdminData = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setIsSyncing(true);
      }
      setError('');
      
      const fleetRes = await fetch(`${API_BASE_URL}/api/vehicles`);
      if (!fleetRes.ok) throw new Error('Failed to load fleet.');
      const fleetData = await fleetRes.json();

      const bookingsRes = await fetch(`${API_BASE_URL}/api/bookings`, { headers });
      if (!bookingsRes.ok) throw new Error('Failed to load bookings.');
      const bookingsData = await bookingsRes.json();

      const inquiriesRes = await fetch(`${API_BASE_URL}/api/inquiries`, { headers });
      if (!inquiriesRes.ok) throw new Error('Failed to load inquiries.');
      const inquiriesData = await inquiriesRes.json();

      const usersRes = await fetch(`${API_BASE_URL}/api/auth/users`, { headers });
      if (!usersRes.ok) throw new Error('Failed to load users list.');
      const usersData = await usersRes.json();

      const promosRes = await fetch(`${API_BASE_URL}/api/promos`, { headers });
      if (!promosRes.ok) throw new Error('Failed to load promo codes list.');
      const promosData = await promosRes.json();

      setFleet(fleetData);
      setBookings(bookingsData);
      setInquiries(inquiriesData);
      setUsers(usersData);
      setPromos(promosData);
    } catch (err) {
      setError(err.message || 'Error loading dashboard records.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, [headers]);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchAllAdminData(true); // Initial load displays the spinner
  }, [user, navigate, fetchAllAdminData]);

  const triggerSuccess = useCallback((msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  }, []);

  // Fleet Event Handlers
  const handleVehicleStatusChange = useCallback(async (carId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/vehicles/${carId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update vehicle status.');
      triggerSuccess(`${data.name} status changed to ${newStatus}.`);
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  const handleVehicleSubmit = useCallback(async (formData) => {
    setError('');
    const formattedFeatures = formData.features
      .split(',')
      .map(f => f.trim())
      .filter(f => f !== '');

    const payload = {
      name: formData.name,
      tagline: formData.tagline,
      price: parseFloat(formData.price),
      type: formData.type,
      category: formData.category,
      image: formData.image,
      badge: formData.badge,
      status: formData.status,
      specs: {
        seats: parseInt(formData.seats),
        luggage: parseInt(formData.luggage),
        transmission: formData.transmission,
        fuel: formData.fuel,
        drive: formData.drive
      },
      features: formattedFeatures
    };

    try {
      let res;
      if (editingVehicle) {
        res = await fetch(`${API_BASE_URL}/api/vehicles/${editingVehicle.id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE_URL}/api/vehicles`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save vehicle.');

      triggerSuccess(editingVehicle ? 'Vehicle profile updated!' : 'New vehicle added to fleet!');
      setEditingVehicle(null);
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [editingVehicle, headers, fetchAllAdminData, triggerSuccess]);

  const handleEditVehicleClick = useCallback((car) => {
    setEditingVehicle(car);
  }, []);

  const handleCancelForm = useCallback(() => {
    setEditingVehicle(null);
  }, []);

  const handleDeleteVehicleClick = useCallback(async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this vehicle?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/vehicles/${id}`, { method: 'DELETE', headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete vehicle.');
      triggerSuccess('Vehicle successfully removed.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  // User Event Handlers
  const handleUserEditClick = useCallback((u) => {
    setEditingUser(u);
  }, []);

  const handleCancelUserEdit = useCallback(() => {
    setEditingUser(null);
  }, []);

  const handleUserSubmit = useCallback(async (formData) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/users/${editingUser._id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update user.');
      triggerSuccess('User profile modified.');
      setEditingUser(null);
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [editingUser, headers, fetchAllAdminData, triggerSuccess]);

  const handleDeleteUserClick = useCallback(async (uId) => {
    if (uId === user.id) {
      setError('You cannot delete your own admin account.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this user profile? All historical reference keys will remain.')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/users/${uId}`, { method: 'DELETE', headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete user.');
      triggerSuccess('User permanently deleted.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [user, headers, fetchAllAdminData, triggerSuccess]);

  // Booking Event Handlers
  const handleBookingStatusToggle = useCallback(async (bId, currentStatus) => {
    const nextStatus = currentStatus === 'confirmed' ? 'cancelled' : 'confirmed';
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${bId}/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change booking status.');
      triggerSuccess(`Booking status changed to ${nextStatus}.`);
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  const handleEditBookingClick = useCallback((b) => {
    setEditingBooking(b);
  }, []);

  const handleCancelBookingEdit = useCallback(() => {
    setEditingBooking(null);
  }, []);

  const handleBookingEditSubmit = useCallback(async (formData) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${editingBooking._id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          ...formData,
          totalPrice: parseFloat(formData.totalPrice)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to modify booking.');
      if (data.pendingChange && data.pendingChange.paymentStatus === 'pending') {
        triggerSuccess(`Booking changes saved! Waiting for customer to pay the extra £${data.pendingChange.additionalAmount.toFixed(2)}.`);
      } else {
        triggerSuccess('Booking updated successfully!');
      }
      setEditingBooking(null);
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [editingBooking, headers, fetchAllAdminData, triggerSuccess]);

  const handlePermanentDeleteBooking = useCallback(async (bId) => {
    if (!window.confirm('WARNING: Permanently deleting a booking completely erases it from database files. Proceed?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${bId}/permanent`, { method: 'DELETE', headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete booking records.');
      triggerSuccess('Booking permanently deleted.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  // Promo Event Handlers
  const handlePromoFormSubmit = useCallback(async (formData) => {
    setError('');
    const payload = {
      code: formData.code,
      discountPercentage: parseFloat(formData.discountPercentage),
      expiresAt: formData.expiresAt,
      isActive: formData.isActive
    };

    try {
      let res;
      if (editingPromo) {
        res = await fetch(`${API_BASE_URL}/api/promos/${editingPromo._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE_URL}/api/promos`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save promo code.');

      triggerSuccess(editingPromo ? 'Promo code updated!' : 'Promo code created!');
      setEditingPromo(null);
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [editingPromo, headers, fetchAllAdminData, triggerSuccess]);

  const handleEditPromoClick = useCallback((p) => {
    setEditingPromo(p);
  }, []);

  const handleCancelPromoEdit = useCallback(() => {
    setEditingPromo(null);
  }, []);

  const handleTogglePromoStatus = useCallback(async (p) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/promos/${p._id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ isActive: !p.isActive })
      });
      if (!res.ok) throw new Error('Failed to toggle status.');
      triggerSuccess('Promo status changed.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  const handleDeletePromo = useCallback(async (pId) => {
    if (!window.confirm('Are you sure you want to delete this promotional code?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/promos/${pId}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Failed to delete promo code.');
      triggerSuccess('Promo code removed.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  // Inquiry Event Handlers
  const handleInquiryStatusChange = useCallback(async (inqId, currentStatus) => {
    const nextStatus = currentStatus === 'unread' ? 'read' : 'unread';
    try {
      const res = await fetch(`${API_BASE_URL}/api/inquiries/${inqId}/read`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: nextStatus })
      });
      if (!res.ok) throw new Error('Failed to update read status.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData]);

  const handleSaveInquiryNotes = useCallback(async (inqId, noteText) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/inquiries/${inqId}/notes`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ adminNotes: noteText })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save admin notes.');
      triggerSuccess('Follow-up log notes saved.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  const handleDeleteInquiry = useCallback(async (inqId) => {
    if (!window.confirm('Delete this inquiry message permanently?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/inquiries/${inqId}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Failed to delete inquiry message.');
      triggerSuccess('Corporate message deleted.');
      fetchAllAdminData(false); // Background sync
    } catch (err) {
      setError(err.message);
    }
  }, [headers, fetchAllAdminData, triggerSuccess]);

  // Export CSV Action
  const handleExportCSV = useCallback((data, filename) => {
    if (!data || data.length === 0) return;
    const headersList = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(headersList.join(','));

    for (const row of data) {
      const values = headersList.map(header => {
        const val = row[header];
        const escaped = ('' + (val !== undefined && val !== null ? val : '')).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  // Analytics Computations
  const analyticsData = useMemo(() => {
    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const unreadInquiriesCount = inquiries.filter(i => i.status === 'unread').length;

    const totalFleet = fleet.length;
    const rentedCount = fleet.filter(c => c.status === 'Rented').length;
    const maintenanceCount = fleet.filter(c => c.status === 'Maintenance').length;
    const availableCount = fleet.filter(c => !c.status || c.status === 'Available').length;
    const occupancyRate = totalFleet ? Math.round((rentedCount / totalFleet) * 100) : 0;

    const categoriesMap = { Luxury: 0, Electric: 0, Standard: 0 };
    fleet.forEach(car => {
      categoriesMap[car.category] = (categoriesMap[car.category] || 0) + 1;
    });

    const confirmedCount = confirmedBookings.length;
    const averageOrderValue = confirmedCount ? totalRevenue / confirmedCount : 0;

    const vehicleBookingCounts = {};
    bookings.forEach(b => {
      if (b.status === 'confirmed' && b.vehicle?.name) {
        vehicleBookingCounts[b.vehicle.name] = (vehicleBookingCounts[b.vehicle.name] || 0) + 1;
      }
    });
    let topCar = 'None';
    let maxCarCount = 0;
    Object.keys(vehicleBookingCounts).forEach(carName => {
      if (vehicleBookingCounts[carName] > maxCarCount) {
        maxCarCount = vehicleBookingCounts[carName];
        topCar = carName;
      }
    });

    const locationCounts = {};
    bookings.forEach(b => {
      if (b.status === 'confirmed' && b.location) {
        locationCounts[b.location] = (locationCounts[b.location] || 0) + 1;
      }
    });
    let topLocation = 'None';
    let maxLocCount = 0;
    Object.keys(locationCounts).forEach(locName => {
      if (locationCounts[locName] > maxLocCount) {
        maxLocCount = locationCounts[locName];
        topLocation = locName.split(' ')[0]; // short city or airport code
      }
    });

    return {
      totalBookings,
      totalRevenue,
      unreadInquiriesCount,
      rentedCount,
      maintenanceCount,
      availableCount,
      occupancyRate,
      categoriesMap,
      averageOrderValue,
      topCar,
      topLocation
    };
  }, [bookings, fleet, inquiries]);

  // Guard: immediate null render for non-admin to prevent flash of content
  if (!user || user.role !== 'admin') {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50/50">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold text-xs mt-3 tracking-wider uppercase">Loading console database...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-850 flex flex-col md:flex-row">
      
      {/* Backdrop overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sleek Minimal White Sidebar Panel */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white flex flex-col transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 border-r border-slate-200/80`}>
        {/* Branding */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 select-none">
            <span className="material-symbols-outlined text-slate-900 font-black text-xl">garage</span>
            <span className="text-xs font-black tracking-wider uppercase text-slate-900 brand-font">Cablo Console</span>
          </div>
          {/* Mobile Close Button */}
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-50 border-none cursor-pointer flex items-center">
            <span className="material-symbols-outlined text-sm font-bold">close</span>
          </button>
        </div>

        {/* User Profile Info */}
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs shadow-xs">
            {user?.name ? user.name[0].toUpperCase() : 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-black text-slate-900 truncate">{user?.name || 'Administrator'}</h4>
            <span className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Platform Admin</span>
          </div>
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="flex-grow px-3.5 py-6 space-y-1.5 overflow-y-auto">
          {[
            { id: 'analytics', label: 'Business Stats', icon: 'monitoring' },
            { id: 'fleet', label: 'Fleet Vehicles', icon: 'directions_car' },
            { id: 'bookings', label: 'Bookings Log', icon: 'calendar_month' },
            { id: 'users', label: 'Registered Clients', icon: 'group' },
            { id: 'promos', label: 'Discounts / Promos', icon: 'sell' },
            { id: 'inquiries', label: 'Corporate Messages', icon: 'business_messages' }
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setError(''); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-black text-[10px] tracking-wider transition-all duration-200 text-left cursor-pointer uppercase border-none ${
                  isActive
                    ? 'bg-slate-900 text-white font-black shadow-md shadow-slate-900/10'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-base font-bold">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Actions */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold text-xs cursor-pointer border-none text-center transition-all"
          >
            <span className="material-symbols-outlined text-sm font-bold">arrow_back</span>
            Back to Website
          </button>
        </div>
      </aside>

      {/* Mobile Top Header Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white text-slate-905 px-4 flex items-center justify-between border-b border-slate-200 z-20">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-50 border-none cursor-pointer flex items-center">
            <span className="material-symbols-outlined text-lg font-bold">menu</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-900 font-black text-lg">garage</span>
            <span className="text-xs font-black tracking-wider uppercase brand-font">Cablo Console</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isSyncing && (
            <span className="flex items-center gap-1.5 text-[8px] font-black text-slate-600 bg-slate-100 border border-slate-200 rounded-full px-2 py-0.5 animate-pulse uppercase tracking-wider select-none">
              <span className="w-1 h-1 bg-slate-500 rounded-full animate-ping"></span>
              Syncing
            </span>
          )}
          <button 
            onClick={() => fetchAllAdminData(false)}
            className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 border-none cursor-pointer flex items-center"
          >
            <span className="material-symbols-outlined text-sm font-bold">refresh</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 md:pl-64 min-h-screen flex flex-col pt-16 md:pt-0">
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 lg:px-10 py-8 space-y-6">
          
          {/* Desktop Dashboard Header */}
          <header className="hidden md:flex items-center justify-between pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  {activeTab === 'analytics' && 'Business Analytics'}
                  {activeTab === 'fleet' && 'Fleet Directory'}
                  {activeTab === 'bookings' && 'Reservations Log'}
                  {activeTab === 'users' && 'Client Profiles'}
                  {activeTab === 'promos' && 'Promotional Coupons'}
                  {activeTab === 'inquiries' && 'Corporate Leads'}
                </h1>
                {isSyncing && (
                  <span className="flex items-center gap-1.5 text-[9px] font-black text-slate-600 bg-slate-100 border border-slate-200 rounded-full px-2 py-0.5 animate-pulse uppercase tracking-wider select-none">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-ping"></span>
                    Syncing
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-450 font-semibold mt-1">Platform management, fleet variables, secure bookings auditing, and client analytics.</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate('/')}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm font-bold">arrow_back</span>
                Back to Site
              </button>
              <button 
                onClick={() => fetchAllAdminData(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border-none"
              >
                <span className="material-symbols-outlined text-sm font-bold">refresh</span>
                Refresh Console
              </button>
            </div>
          </header>

          {/* Global Toast Alerts */}
          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in shadow-xs">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              <span>{successMsg}</span>
            </div>
          )}
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-655 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in shadow-xs">
              <span className="material-symbols-outlined text-sm">warning</span>
              <span>{error}</span>
            </div>
          )}

          {/* Tab Render Content */}
          <div className="pt-2 md:pt-0">
            {activeTab === 'analytics' && (
              <AnalyticsTab analytics={analyticsData} fleet={fleet} bookings={bookings} />
            )}

            {activeTab === 'fleet' && (
              <FleetTab 
                fleet={fleet} 
                onEditVehicle={handleEditVehicleClick} 
                onDeleteVehicle={handleDeleteVehicleClick} 
                onStatusChange={handleVehicleStatusChange}
                editingVehicle={editingVehicle}
                onFormSubmit={handleVehicleSubmit}
                onCancelForm={handleCancelForm}
              />
            )}

            {activeTab === 'bookings' && (
              <BookingsTab 
                bookings={bookings} 
                fleet={fleet}
                onStatusToggle={handleBookingStatusToggle}
                onEditBooking={handleEditBookingClick}
                onDeleteBooking={handlePermanentDeleteBooking}
                onExportCSV={handleExportCSV}
                editingBooking={editingBooking}
                onBookingEditSubmit={handleBookingEditSubmit}
                onCancelEdit={handleCancelBookingEdit}
              />
            )}

            {activeTab === 'users' && (
              <UsersTab 
                users={users}
                onEditUser={handleUserEditClick}
                onDeleteUser={handleDeleteUserClick}
                onExportCSV={handleExportCSV}
                editingUser={editingUser}
                onUserEditSubmit={handleUserSubmit}
                onCancelUserEdit={handleCancelUserEdit}
                currentUserId={user.id}
              />
            )}

            {activeTab === 'promos' && (
              <PromosTab 
                promos={promos}
                onEditPromo={handleEditPromoClick}
                onTogglePromo={handleTogglePromoStatus}
                onDeletePromo={handleDeletePromo}
                editingPromo={editingPromo}
                onPromoFormSubmit={handlePromoFormSubmit}
                onCancelPromoEdit={handleCancelPromoEdit}
              />
            )}

            {activeTab === 'inquiries' && (
              <InquiriesTab 
                inquiries={inquiries}
                onStatusToggle={handleInquiryStatusChange}
                onSaveNotes={handleSaveInquiryNotes}
                onDelete={handleDeleteInquiry}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
