import React, { useEffect } from 'react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const { message, type } = toast;

  const iconName = 
    type === 'success' 
      ? 'check_circle' 
      : type === 'error'
        ? 'warning'
        : 'info';

  const iconColor = 
    type === 'success' 
      ? 'text-emerald-600 bg-emerald-50 border-emerald-100/50' 
      : type === 'error'
        ? 'text-rose-600 bg-rose-50 border-rose-100/50'
        : 'text-blue-600 bg-blue-50 border-blue-100/50';

  const title = 
    type === 'success' 
      ? 'Success' 
      : type === 'error'
        ? 'Error'
        : 'Notice';

  const progressBg =
    type === 'success'
      ? 'bg-emerald-500'
      : type === 'error'
        ? 'bg-rose-500'
        : 'bg-blue-500';

  return (
    <div className="fixed bottom-6 right-6 z-9999 w-full max-w-sm px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-start gap-3.5 p-4 bg-white/95 border border-slate-200/80 rounded-2xl shadow-xl backdrop-blur-md transition-all duration-300 relative overflow-hidden animate-slide-in-right">
        {/* Left Side Status Icon with Circular Badge */}
        <div className={`p-1.5 rounded-xl border flex items-center justify-center ${iconColor} flex-shrink-0`}>
          <span className="material-symbols-outlined text-lg font-bold">{iconName}</span>
        </div>

        {/* Text Content */}
        <div className="flex-grow space-y-0.5 text-left pr-4">
          <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-wider">{title}</h4>
          <p className="text-[11px] font-semibold text-slate-500 leading-normal">{message}</p>
        </div>

        {/* Close button */}
        <button 
          onClick={onClose} 
          className="hover:bg-slate-50 hover:text-slate-700 text-slate-400 rounded-lg transition-all cursor-pointer border-none bg-transparent flex items-center p-1 absolute top-3 right-3"
        >
          <span className="material-symbols-outlined text-sm font-bold">close</span>
        </button>

        {/* Animated Progress Bar at bottom */}
        <div className={`absolute bottom-0 left-0 h-0.5 ${progressBg} animate-toast-progress`} />
      </div>
    </div>
  );
}
