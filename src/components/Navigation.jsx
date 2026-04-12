import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navigation() {
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getLinkClasses = (path) => {
    const isActive = pathname === path || (path === '/search' && pathname.startsWith('/vehicle'));
    return `font-semibold pb-1 transition-colors duration-200 border-b-2 ${
      isActive 
        ? 'text-blue-700 dark:text-blue-400 border-blue-700' 
        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-blue-600 dark:hover:text-blue-300'
    }`;
  };

  const getMobileLinkClasses = (path) => {
    const isActive = pathname === path || (path === '/search' && pathname.startsWith('/vehicle'));
    return `block px-4 py-3 font-semibold rounded-lg transition-colors duration-200 ${
      isActive 
        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' 
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;
  };

  return (
    <header className="bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md fixed top-0 w-full z-50 border-b border-outline-variant/10">
      <nav className="flex justify-between items-center w-full px-4 md:px-8 py-4 max-w-7xl mx-auto">
        <div className="text-xl font-bold tracking-tighter text-slate-900 dark:text-slate-50 brand-font">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>The Precision Collective</Link>
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link className={getLinkClasses('/')} to="/">Rent</Link>
          <Link className={getLinkClasses('/locations')} to="/locations">Locations</Link>
          <Link className={getLinkClasses('/search')} to="/search">Fleet</Link>
          <Link className={getLinkClasses('/business')} to="/business">Business</Link>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => alert('Authentication module pending.')}
            className="hidden md:block px-6 py-2 rounded-DEFAULT bg-secondary text-on-secondary font-semibold hover:bg-secondary-container transition-all duration-200 linear-polish"
          >
            Sign In
          </button>
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-slate-600 dark:text-slate-400"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <span className="material-symbols-outlined text-lg">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-slate-50 dark:bg-slate-900 border-b border-outline-variant/10 shadow-lg py-4 px-4 flex flex-col gap-2">
          <Link className={getMobileLinkClasses('/')} to="/" onClick={() => setIsMobileMenuOpen(false)}>Rent</Link>
          <Link className={getMobileLinkClasses('/locations')} to="/locations" onClick={() => setIsMobileMenuOpen(false)}>Locations</Link>
          <Link className={getMobileLinkClasses('/search')} to="/search" onClick={() => setIsMobileMenuOpen(false)}>Fleet</Link>
          <Link className={getMobileLinkClasses('/business')} to="/business" onClick={() => setIsMobileMenuOpen(false)}>Business</Link>
          <div className="h-px bg-outline-variant/20 my-2"></div>
          <button onClick={() => { setIsMobileMenuOpen(false); alert('Authentication module pending.'); }} className="w-full text-left px-4 py-3 font-semibold text-secondary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
            Sign In
          </button>
        </div>
      )}
    </header>
  );
}

export default Navigation;
