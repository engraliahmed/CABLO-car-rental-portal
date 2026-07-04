import React, { useState, useEffect } from 'react';

const UserEditModal = React.memo(({ user, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    role: 'customer'
  });

  useEffect(() => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      licenseNumber: user.licenseNumber || '',
      role: user.role || 'customer'
    });
  }, [user]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs text-left">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-md w-full p-6 space-y-6">
        
        <div className="flex justify-between items-center pb-2 border-b border-slate-50">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Modify User Account</h3>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Edit role permissions and documentation details.</p>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-50 border-none cursor-pointer flex items-center">
            <span className="material-symbols-outlined text-sm font-bold">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Full Name</label>
            <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Email Address</label>
            <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Phone Number</label>
            <input name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="+1 (555) 0122" />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Driving License</label>
            <input name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="DL-82938192" />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Access Role Privilege</label>
            <select name="role" value={formData.role} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-850 outline-none">
              <option value="customer">Customer / Guest</option>
              <option value="admin">System Administrator</option>
            </select>
          </div>

          <div className="flex gap-2.5 pt-4">
            <button type="submit" className="flex-grow py-3 rounded-xl bg-slate-905 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer border-none text-center">
              Save User Changes
            </button>
            <button type="button" onClick={onCancel} className="px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
              Cancel
            </button>
          </div>
        </form>

      </div>
    </div>
  );
});

export default UserEditModal;
