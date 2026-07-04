import React from 'react';
import PromoForm from './PromoForm';

const PromosTab = React.memo(({ promos, onEditPromo, onTogglePromo, onDeletePromo, editingPromo, onPromoFormSubmit, onCancelPromoEdit }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in text-left">
      
      <div className="lg:col-span-7 space-y-4">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-2">Discount Coupons ({promos.length} codes)</h2>
        {promos.length === 0 ? (
          <p className="text-slate-400 text-center py-12 bg-white rounded-3xl border border-slate-150 font-semibold text-xs">The database contains no coupons.</p>
        ) : (
          <div className="space-y-3.5">
            {promos.map(p => {
              const isExpired = p.expiresAt && p.expiresAt < new Date().toISOString().split('T')[0];
              return (
                <div key={p._id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex gap-4 items-center flex-wrap sm:flex-nowrap">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-800">
                    <span className="material-symbols-outlined text-lg">local_offer</span>
                  </div>

                  <div className="flex-grow">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-905 uppercase">{p.code}</span>
                      <span className="text-[9px] font-black text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase tracking-wider">
                        {p.discountPercentage}% OFF
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold mt-1">
                      Expires: {p.expiresAt || 'Never'} {isExpired && <span className="text-red-500 font-bold">(Expired)</span>}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => onTogglePromo(p._id, !p.isActive)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border uppercase cursor-pointer ${
                        p.isActive && !isExpired
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-150'
                          : 'bg-red-50 text-red-700 border-red-100'
                      }`}
                    >
                      {p.isActive && !isExpired ? 'Active' : 'Inactive'}
                    </button>

                    <button onClick={() => onEditPromo(p)} className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl text-slate-700 cursor-pointer">
                      <span className="material-symbols-outlined text-sm font-bold">edit</span>
                    </button>
                    
                    <button onClick={() => onDeletePromo(p._id)} className="p-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl text-red-655 cursor-pointer">
                      <span className="material-symbols-outlined text-sm font-bold">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 shadow-md">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-6">
          {editingPromo ? 'Edit Coupon Code' : 'Create Promo Coupon'}
        </h2>
        <PromoForm editingPromo={editingPromo} onSubmit={onPromoFormSubmit} onCancel={onCancelPromoEdit} />
      </div>

    </div>
  );
});

export default PromosTab;
