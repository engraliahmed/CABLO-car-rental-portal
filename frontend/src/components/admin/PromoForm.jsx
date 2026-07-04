import React, { useState, useEffect } from 'react';

const PromoForm = React.memo(({ editingPromo, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    code: '',
    discountPercentage: '',
    expiresAt: '',
    isActive: true
  });

  useEffect(() => {
    if (editingPromo) {
      setFormData({
        code: editingPromo.code,
        discountPercentage: editingPromo.discountPercentage.toString(),
        expiresAt: editingPromo.expiresAt || '',
        isActive: editingPromo.isActive !== false
      });
    } else {
      setFormData({
        code: '',
        discountPercentage: '',
        expiresAt: '',
        isActive: true
      });
    }
  }, [editingPromo]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Promo Coupon Code</label>
        <input required name="code" value={formData.code} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900 uppercase" placeholder="SUMMER50" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Discount (%)</label>
          <input required type="number" name="discountPercentage" value={formData.discountPercentage} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="15" />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Expiration Date</label>
          <input required type="date" name="expiresAt" value={formData.expiresAt} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" />
        </div>
      </div>

      <label className="flex items-center gap-2.5 p-1 cursor-pointer select-none">
        <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900" />
        <span className="text-xs font-bold text-slate-850">Activate Promo Coupon Immediately</span>
      </label>

      <div className="flex gap-2.5 pt-4">
        <button type="submit" className="flex-grow py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer border-none text-center">
          {editingPromo ? 'Update Coupon' : 'Create Coupon'}
        </button>
        {editingPromo && (
          <button type="button" onClick={onCancel} className="px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
});

export default PromoForm;
