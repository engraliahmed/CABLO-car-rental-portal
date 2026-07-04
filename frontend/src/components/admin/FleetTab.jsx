import React from 'react';
import VehicleForm from './VehicleForm';

const FleetTab = React.memo(({ fleet, onEditVehicle, onDeleteVehicle, onStatusChange, editingVehicle, onFormSubmit, onCancelForm }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in text-left">
      <div className="lg:col-span-7 space-y-4">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-2">Fleet Directory ({fleet.length} Vehicles)</h2>
        {fleet.length === 0 ? (
          <p className="text-slate-400 text-center py-12 bg-white rounded-3xl border border-slate-150 font-semibold text-xs">The database contains no cars.</p>
        ) : (
          <div className="space-y-3.5">
            {fleet.map(car => (
              <div key={car.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex gap-4 items-center flex-wrap sm:flex-nowrap">
                <img src={car.image} alt={car.name} className="w-20 aspect-video rounded-xl object-cover bg-slate-50 border border-slate-100" />
                <div className="flex-grow">
                  <h3 className="font-extrabold text-sm text-slate-900">{car.name}</h3>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{car.category} • {car.type}</p>
                  <p className="text-xs font-black text-slate-800 mt-1">£{car.price.toFixed(2)}/day</p>
                </div>

                <div className="flex items-center gap-2">
                  <select 
                    value={car.status || 'Available'}
                    onChange={(e) => onStatusChange(car.id, e.target.value)}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border uppercase cursor-pointer ${
                      (car.status || 'Available') === 'Available'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-150'
                        : (car.status === 'Rented')
                          ? 'bg-blue-50 text-blue-700 border-blue-150'
                          : 'bg-slate-150 text-slate-600 border-slate-200'
                    }`}
                  >
                    <option value="Available">Available</option>
                    <option value="Rented">Rented</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>

                  <button onClick={() => onEditVehicle(car)} className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl text-slate-700 cursor-pointer">
                    <span className="material-symbols-outlined text-sm font-bold">edit</span>
                  </button>
                  <button onClick={() => onDeleteVehicle(car.id)} className="p-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl text-red-655 cursor-pointer">
                    <span className="material-symbols-outlined text-sm font-bold">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div id="vehicle-form-section" className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 shadow-md">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-6">
          {editingVehicle ? `Edit ${editingVehicle.name}` : 'Add New Fleet Vehicle'}
        </h2>
        <VehicleForm editingVehicle={editingVehicle} onSubmit={onFormSubmit} onCancel={onCancelForm} />
      </div>
    </div>
  );
});

export default FleetTab;
