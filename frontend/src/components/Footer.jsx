import React from 'react';
import { Link } from 'react-router-dom';
import { useRent } from '../context/RentContext';

function Footer() {
  const { triggerToast } = useRent();
  return (
    <footer className="bg-white border-t border-slate-100 pt-16 pb-12 text-slate-600">
      <div className="max-w-7xl mx-auto px-8 md:px-12 lg:px-16">
        
        {/* Top Link Columns (4-column layout) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-12">
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-5 space-y-5">
            <span className="font-headline font-black text-2xl text-slate-900 tracking-tight">Cablo</span>
            <p className="text-xs text-slate-450 leading-relaxed max-w-xs">
              Pioneering premium car rental services with zero hidden fees, contactless digital key options, and 24/7 client support. Experience mobility on your own terms.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => triggerToast('Follow us on social media for updates!', 'info')} 
                className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-900 hover:text-white border border-slate-100/80 flex items-center justify-center text-slate-500 transition-all cursor-pointer active:scale-95" 
                aria-label="Share"
              >
                <span className="material-symbols-outlined text-[16px]">share</span>
              </button>
              <button 
                onClick={() => triggerToast('Email support: support@cablo.com', 'info')} 
                className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-900 hover:text-white border border-slate-100/80 flex items-center justify-center text-slate-500 transition-all cursor-pointer active:scale-95" 
                aria-label="Email"
              >
                <span className="material-symbols-outlined text-[16px]">mail</span>
              </button>
              <button 
                onClick={() => triggerToast('Call support: +1 (800) 555-0199', 'info')} 
                className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-900 hover:text-white border border-slate-100/80 flex items-center justify-center text-slate-500 transition-all cursor-pointer active:scale-95" 
                aria-label="Phone"
              >
                <span className="material-symbols-outlined text-[16px]">phone</span>
              </button>
            </div>
          </div>
          
          {/* Column 2: Services */}
          <div className="lg:col-span-2">
            <h4 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Services</h4>
            <ul className="space-y-3">
              <li><Link to="/search" className="text-xs text-slate-450 hover:text-slate-900 transition-colors font-semibold">Our Fleet</Link></li>
              <li><Link to="/search" className="text-xs text-slate-450 hover:text-slate-900 transition-colors font-semibold">Electric Vehicles</Link></li>
              <li><Link to="/solutions" className="text-xs text-slate-450 hover:text-slate-900 transition-colors font-semibold">Long-term Rental</Link></li>
              <li><span className="text-xs text-slate-400 font-semibold cursor-default hover:text-slate-400">Airport Pickups</span></li>
            </ul>
          </div>
          
          {/* Column 3: Company */}
          <div className="lg:col-span-2">
            <h4 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Company</h4>
            <ul className="space-y-3">
              <li><Link to="/solutions" className="text-xs text-slate-450 hover:text-slate-900 transition-colors font-semibold">Corporate Accounts</Link></li>
              <li><Link to="/locations" className="text-xs text-slate-450 hover:text-slate-900 transition-colors font-semibold">Global Locations</Link></li>
              <li><span className="text-xs text-slate-400 font-semibold cursor-default hover:text-slate-400">About Us</span></li>
              <li><span className="text-xs text-slate-400 font-semibold cursor-default hover:text-slate-400">Partnerships</span></li>
            </ul>
          </div>

          {/* Column 4: Resources */}
          <div className="lg:col-span-3">
            <h4 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Resources</h4>
            <ul className="space-y-3">
              <li><span className="text-xs text-slate-400 font-semibold cursor-default hover:text-slate-400">Help Center</span></li>
              <li><span className="text-xs text-slate-400 font-semibold cursor-default hover:text-slate-400">Rental Guide</span></li>
              <li><span className="text-xs text-slate-400 font-semibold cursor-default hover:text-slate-400">Safety Standards</span></li>
              <li><Link to="/solutions" className="text-xs text-slate-450 hover:text-slate-900 transition-colors font-semibold">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        {/* Middle Section: Full-width Horizontal Newsletter Subscription Box */}
        <div className="border-t border-slate-100 pt-8 pb-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-md space-y-1">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Newsletter</h4>
            <p className="text-xs text-slate-450 leading-relaxed font-semibold">Subscribe for corporate updates, promos, and luxury fleet additions.</p>
          </div>
          <form className="flex gap-2 w-full md:max-w-xl" onSubmit={(e) => { e.preventDefault(); triggerToast('Subscribed! We will keep you updated.', 'success'); }}>
            <input 
              type="email" 
              placeholder="Email Address" 
              className="flex-grow bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all text-slate-700 placeholder:text-slate-400"
              required
            />
            <button type="submit" className="whitespace-nowrap px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-sm">
              Subscribe
            </button>
          </form>
        </div>
        
        {/* Bottom Section: Copyright, Acceptable Payment Cards, Policies */}
        <div className="flex flex-col lg:flex-row justify-between items-center pt-8 border-t border-slate-100 gap-6 text-xs text-slate-455 font-semibold">
          <p className="order-3 lg:order-1 text-center lg:text-left text-slate-400">© 2026 Cablo. All rights reserved.</p>
          
          {/* Acceptable Cards Grid */}
          <div className="order-1 lg:order-2 flex flex-col items-center gap-2">
            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Accepted Payment Methods</span>
            <div className="flex items-center gap-2">
              {/* Visa Logo */}
              <div className="h-8.5 w-14 bg-white border border-slate-200/80 rounded-lg flex items-center justify-center shadow-[0_1px_1px_rgba(0,0,0,0.015)] select-none hover:border-slate-350 hover:shadow-xs transition-all duration-200">
                <svg className="h-4.5 w-auto select-none" viewBox="0 7.4 24 8.4" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" fill="#1A1F71"/>
                </svg>
              </div>

              {/* Mastercard Logo */}
              <div className="h-8.5 w-14 bg-white border border-slate-200/80 rounded-lg flex items-center justify-center shadow-[0_1px_1px_rgba(0,0,0,0.015)] select-none hover:border-slate-350 hover:shadow-xs transition-all duration-200">
                <svg className="h-6 w-auto select-none" viewBox="0 0 24 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="7.5" cy="7.5" r="7.5" fill="#EB001B"/>
                  <circle cx="16.5" cy="7.5" r="7.5" fill="#F79E1B" fillOpacity="0.85"/>
                </svg>
              </div>

              {/* AMEX Logo */}
              <div className="h-8.5 w-14 bg-white border border-slate-200/80 rounded-lg flex items-center justify-center shadow-[0_1px_1px_rgba(0,0,0,0.015)] select-none hover:border-slate-350 hover:shadow-xs transition-all duration-200">
                <div className="h-6.5 w-6.5 bg-[#0070CD] rounded-[3px] flex items-center justify-center">
                  <span className="text-white text-[7px] font-black tracking-tighter leading-none" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>AMEX</span>
                </div>
              </div>

              {/* Apple Pay Logo */}
              <div className="h-8.5 w-14 bg-white border border-slate-200/80 rounded-lg flex items-center justify-center select-none shadow-[0_1px_1px_rgba(0,0,0,0.015)] hover:border-slate-350 hover:shadow-xs transition-all duration-200">
                <div className="flex items-center gap-0.5">
                  <svg className="h-4 w-auto text-black fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.21.67-2.93 1.49-.62.69-1.16 1.84-1.01 2.96 1.12.09 2.27-.58 2.95-1.39z"/>
                  </svg>
                  <span className="text-black text-[10px] font-black tracking-tight leading-none" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>Pay</span>
                </div>
              </div>

              {/* Google Pay Logo */}
              <div className="h-8.5 w-14 bg-white border border-slate-200/80 rounded-lg flex items-center justify-center select-none shadow-[0_1px_1px_rgba(0,0,0,0.015)] hover:border-slate-350 hover:shadow-xs transition-all duration-200">
                <div className="flex items-center gap-0.5">
                  <svg className="h-4 w-4 select-none" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C4 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 4 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  <span className="text-[#5F6368] text-[10px] font-black tracking-tight leading-none" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>Pay</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Policy Links */}
          <div className="order-2 lg:order-3 flex gap-6 mt-2 lg:mt-0 text-slate-450">
            <Link to="/privacy" className="hover:text-slate-900 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-slate-900 transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
