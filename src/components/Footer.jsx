import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-surface-container-highest dark:bg-slate-900 border-t border-outline-variant/20 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          <div className="col-span-1 md:col-span-1">
            <div className="text-xl font-bold tracking-tighter text-secondary brand-font mb-6">
              The Precision Collective
            </div>
            <p className="text-on-surface-variant max-w-sm mb-8 leading-relaxed">
              Bespoke mobility solutions for the discerning traveler. Experience precision engineering and curated comfort.
            </p>
            <div className="flex gap-4">
              <button onClick={() => alert('Social sharing pending.')} className="w-10 h-10 rounded-DEFAULT bg-surface-container flex items-center justify-center text-on-surface hover:bg-secondary hover:text-on-secondary transition-colors" aria-label="Share">
                <span className="material-symbols-outlined text-[20px]">share</span>
              </button>
              <button onClick={() => alert('Mail client pending.')} className="w-10 h-10 rounded-DEFAULT bg-surface-container flex items-center justify-center text-on-surface hover:bg-secondary hover:text-on-secondary transition-colors" aria-label="Email">
                <span className="material-symbols-outlined text-[20px]">mail</span>
              </button>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-on-surface mb-6 uppercase tracking-wider text-sm">Services</h4>
            <ul className="space-y-4">
              <li><Link to="/search" className="text-on-surface-variant hover:text-secondary transition-colors">Executive Fleet</Link></li>
              <li><Link to="/search" className="text-on-surface-variant hover:text-secondary transition-colors">Electric Vehicles</Link></li>
              <li><Link to="/search" className="text-on-surface-variant hover:text-secondary transition-colors">Long-term Leasing</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-on-surface mb-6 uppercase tracking-wider text-sm">Company</h4>
            <ul className="space-y-4">
              <li><Link to="/business" className="text-on-surface-variant hover:text-secondary transition-colors">Corporate Accounts</Link></li>
              <li><Link to="/locations" className="text-on-surface-variant hover:text-secondary transition-colors">Global Locations</Link></li>
              <li><Link to="/" className="text-on-surface-variant hover:text-secondary transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-on-surface mb-6 uppercase tracking-wider text-sm">Stay Updated</h4>
            <p className="text-on-surface-variant mb-4">Subscribe for exclusive fleet additions.</p>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); alert('Newsletter subscription successful.'); }}>
              <input 
                type="email" 
                placeholder="Email Address" 
                className="flex-grow px-4 py-3 rounded-DEFAULT bg-surface-container border-none focus:ring-2 focus:ring-secondary text-primary placeholder:text-outline"
                required
              />
              <button type="submit" className="px-6 py-3 rounded-DEFAULT bg-secondary text-on-secondary font-bold hover:bg-secondary-container transition-colors">
                Join
              </button>
            </form>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-outline-variant/20 text-sm text-on-surface-variant">
          <p>© 2026 The Precision Collective. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link to="/" className="hover:text-secondary transition-colors">Privacy Policy</Link>
            <Link to="/" className="hover:text-secondary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
