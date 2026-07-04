import React, { useState, useEffect } from 'react';

const VehicleForm = React.memo(({ editingVehicle, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    price: '',
    type: 'Sedan',
    category: 'Luxury',
    image: '',
    badge: '',
    status: 'Available',
    seats: 5,
    luggage: 2,
    transmission: 'Automatic',
    fuel: 'Petrol/Diesel',
    drive: 'AWD',
    features: ''
  });

  useEffect(() => {
    if (editingVehicle) {
      setFormData({
        name: editingVehicle.name,
        tagline: editingVehicle.tagline || '',
        price: editingVehicle.price.toString(),
        type: editingVehicle.type,
        category: editingVehicle.category,
        image: editingVehicle.image,
        badge: editingVehicle.badge || '',
        status: editingVehicle.status || 'Available',
        seats: editingVehicle.specs?.seats || 5,
        luggage: editingVehicle.specs?.luggage || 2,
        transmission: editingVehicle.specs?.transmission || 'Automatic',
        fuel: editingVehicle.specs?.fuel || 'Petrol/Diesel',
        drive: editingVehicle.specs?.drive || 'AWD',
        features: editingVehicle.features?.join(', ') || ''
      });
    } else {
      setFormData({
        name: '',
        tagline: '',
        price: '',
        type: 'Sedan',
        category: 'Luxury',
        image: '',
        badge: '',
        status: 'Available',
        seats: 5,
        luggage: 2,
        transmission: 'Automatic',
        fuel: 'Petrol/Diesel',
        drive: 'AWD',
        features: ''
      });
    }
  }, [editingVehicle]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Vehicle Name</label>
          <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="e.g. BMW 5 Series" />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Daily Price (£)</label>
          <input required type="number" name="price" value={formData.price} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="145" />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Tagline</label>
        <input name="tagline" value={formData.tagline} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="Luxury Performance Sedan" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Body Type</label>
          <select name="type" value={formData.type} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-850 outline-none">
            <option>Sedan</option>
            <option>SUV</option>
            <option>Hatchback</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Category</label>
          <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-855 outline-none">
            <option>Luxury</option>
            <option>Electric</option>
            <option>Standard</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-855 outline-none">
            <option value="Available">Available</option>
            <option value="Rented">Rented</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Image URL</label>
        <input required name="image" value={formData.image} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="https://..." />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Seats</label>
          <input type="number" name="seats" value={formData.seats} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Luggage</label>
          <input type="number" name="luggage" value={formData.luggage} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Badge</label>
          <input name="badge" value={formData.badge} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" placeholder="Recommended" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Gearbox</label>
          <select name="transmission" value={formData.transmission} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-850 outline-none">
            <option>Automatic</option>
            <option>Manual</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Fuel</label>
          <input name="fuel" value={formData.fuel} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" placeholder="Diesel" />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Drive</label>
          <input name="drive" value={formData.drive} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none" placeholder="AWD" />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Features (comma-separated)</label>
        <input name="features" value={formData.features} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" placeholder="CarPlay, Leather Seats" />
      </div>

      <div className="flex gap-2.5 pt-4">
        <button type="submit" className="flex-grow py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer border-none text-center">
          {editingVehicle ? 'Update Vehicle' : 'Add to Fleet'}
        </button>
        {editingVehicle && (
          <button type="button" onClick={onCancel} className="px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
});

export default VehicleForm;
