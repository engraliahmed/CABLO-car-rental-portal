import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';
import { API_BASE_URL } from '../config';

export default function Profile() {
  const navigate = useNavigate();
  const { user, token, loginUser, triggerToast } = useRent();

  // Active Menu Tab: 'details' | 'security' | 'stats'
  const [activeTab, setActiveTab] = useState('details');

  // Personal Info Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [infoLoading, setInfoLoading] = useState(false);

  // Security/Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // User Stats State
  const [bookingCount, setBookingCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    // Redirect if guest
    if (!user) {
      navigate('/login');
      return;
    }

    // Admins do not have access to this client profile page
    if (user.role === 'admin') {
      triggerToast('Admins are managed via the main console.', 'info');
      navigate('/admin');
      return;
    }

    // Set initial form states
    setName(user.name || '');
    setPhone(user.phone || '');
    setLicenseNumber(user.licenseNumber || '');
  }, [user, navigate, triggerToast]);

  // Fetch basic stats to show in dashboard overview
  useEffect(() => {
    if (!user || user.role === 'admin' || !token) return;

    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/bookings/my`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          setBookingCount(data.length);
          const active = data.filter(b => b.status === 'active' || b.status === 'confirmed').length;
          setActiveCount(active);
        }
      } catch (err) {
        console.error('Error fetching profile stats:', err);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, [user, token]);

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      triggerToast('Name must be at least 2 characters long.', 'error');
      return;
    }

    setInfoLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, phone, licenseNumber })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update details.');

      // Update global context session
      loginUser(data, token);
      triggerToast('Profile information updated successfully.', 'success');
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setInfoLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      triggerToast('New password must be at least 8 characters long.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      triggerToast('Passwords do not match.', 'error');
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change password.');

      triggerToast('Password updated successfully.', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!user || user.role === 'admin') return null;

  const userInitials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="bg-slate-50/50 text-slate-850 pt-24 min-h-screen">
      <main className="max-w-6xl mx-auto px-6 py-12">
        
        {/* Header Block */}
        <div className="mb-10 text-left space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">Account Settings</span>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight">My Profile</h1>
          <p className="text-xs text-slate-400 font-semibold">Manage your personal information, licensing documentation, and password security.</p>
        </div>

        {/* Profile Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column - Card Sidebar (4 Columns) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Profile Avatar Card */}
            <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm text-center flex flex-col items-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 text-2xl font-black flex items-center justify-center border-2 border-blue-100/50 shadow-inner">
                {userInitials}
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-850 leading-tight">{user.name}</h3>
                <p className="text-xs text-slate-400 font-semibold leading-none">{user.email}</p>
              </div>
              <div className="inline-flex px-3 py-1 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                Cablo Gold Member
              </div>
            </div>

            {/* Navigation Tabs List */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-2 flex flex-col gap-1">
              <button 
                onClick={() => setActiveTab('details')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border-none bg-transparent cursor-pointer text-left ${
                  activeTab === 'details' 
                    ? 'bg-blue-50 text-blue-650' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="material-symbols-outlined text-lg">person</span>
                Personal Details
              </button>
              <button 
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border-none bg-transparent cursor-pointer text-left ${
                  activeTab === 'security' 
                    ? 'bg-blue-50 text-blue-650' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="material-symbols-outlined text-lg">shield</span>
                Security & Password
              </button>
              <button 
                onClick={() => setActiveTab('stats')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border-none bg-transparent cursor-pointer text-left ${
                  activeTab === 'stats' 
                    ? 'bg-blue-50 text-blue-650' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="material-symbols-outlined text-lg">bar_chart</span>
                Rental Analytics
              </button>
            </div>

          </div>

          {/* Right Column - Dynamic Card Panels (8 Columns) */}
          <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8 min-h-[400px]">
            
            {/* Tab 1: Personal Details */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                <div className="border-b border-slate-50 pb-4 text-left">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Personal Information</h3>
                  <p className="text-[11px] text-slate-400 font-semibold leading-normal mt-0.5">Please ensure all entries match your driver's license precisely.</p>
                </div>

                <form onSubmit={handleUpdateInfo} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className="space-y-1.5 text-left">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Full Name</label>
                      <input 
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-450 outline-none rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 transition-all"
                        placeholder="John Doe"
                      />
                    </div>
                    {/* Email (Read Only) */}
                    <div className="space-y-1.5 text-left">
                      <div className="flex items-center justify-between">
                        <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Email Address</label>
                        <span className="text-[9px] text-slate-400 font-bold flex items-center gap-0.5"><span className="material-symbols-outlined text-[10px]">lock</span>Locked</span>
                      </div>
                      <input 
                        type="email" 
                        disabled
                        value={user.email}
                        className="w-full bg-slate-100/60 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-slate-400 cursor-not-allowed outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Phone */}
                    <div className="space-y-1.5 text-left">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Phone Number</label>
                      <input 
                        type="text" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-450 outline-none rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 transition-all"
                        placeholder="+1 (555) 0199"
                      />
                    </div>
                    {/* License Number */}
                    <div className="space-y-1.5 text-left">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Driving License Number</label>
                      <input 
                        type="text" 
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-450 outline-none rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 transition-all"
                        placeholder="DL-82930219"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      type="submit"
                      disabled={infoLoading}
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer border-none shadow-md shadow-blue-100 flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                    >
                      {infoLoading ? 'Saving...' : 'Save Profile Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 2: Security & Password */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="border-b border-slate-50 pb-4 text-left">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Security Settings</h3>
                  <p className="text-[11px] text-slate-400 font-semibold leading-normal mt-0.5">Update your account password to ensure session confidentiality.</p>
                </div>

                <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                  {/* Current Password */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Current Password</label>
                    <input 
                      type="password" 
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-450 outline-none rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 transition-all"
                      placeholder="••••••••"
                    />
                  </div>

                  {/* New Password */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">New Password (Min. 8 characters)</label>
                    <input 
                      type="password" 
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-450 outline-none rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 transition-all"
                      placeholder="••••••••"
                    />
                  </div>

                  {/* Confirm New Password */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-450 outline-none rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 transition-all"
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      type="submit"
                      disabled={passwordLoading}
                      className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all cursor-pointer border-none shadow-md flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                    >
                      {passwordLoading ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 3: Rental Analytics */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                <div className="border-b border-slate-50 pb-4 text-left">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Rental Analytics</h3>
                  <p className="text-[11px] text-slate-400 font-semibold leading-normal mt-0.5">Overview of your activity with Cablo Fleet Logistics.</p>
                </div>

                {statsLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-6 h-6 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {/* Stat 1 */}
                    <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-2">
                      <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm font-bold">receipt_long</span>
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">Total Bookings</p>
                        <p className="text-2xl font-black text-slate-800">{bookingCount}</p>
                      </div>
                    </div>

                    {/* Stat 2 */}
                    <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-2">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm font-bold">directions_car</span>
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">Active Bookings</p>
                        <p className="text-2xl font-black text-slate-800">{activeCount}</p>
                      </div>
                    </div>

                    {/* Stat 3 */}
                    <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-2">
                      <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm font-bold">verified_user</span>
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">Identity Status</p>
                        <p className="text-xs font-black text-emerald-600 mt-2 uppercase tracking-wide flex items-center gap-0.5"><span className="material-symbols-outlined text-sm">verified</span>Verified</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </main>
    </div>
  );
}
