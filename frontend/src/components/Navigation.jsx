import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useRent } from '../context/RentContext';

function Navigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, logoutUser } = useRent();

  const handleLogout = () => {
    logoutUser();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const getLinkClasses = (path) => {
    const isActive = pathname === path || (path === '/search' && pathname.startsWith('/vehicle'));
    return `text-sm font-semibold tracking-wide pb-1 transition-all duration-200 border-b-2 ${
      isActive 
        ? 'text-blue-600 border-blue-600' 
        : 'text-slate-600 border-transparent hover:text-blue-500 hover:border-slate-300'
    }`;
  };

  const getMobileLinkClasses = (path) => {
    const isActive = pathname === path || (path === '/search' && pathname.startsWith('/vehicle'));
    return `block px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 ${
      isActive 
        ? 'bg-blue-50 text-blue-600' 
        : 'text-slate-600 hover:bg-slate-50'
    }`;
  };

  return (
    <header className="bg-white/95 backdrop-blur-md fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-7xl z-50 rounded-2xl border border-slate-100 shadow-md transition-all duration-300">
      <nav className="flex justify-between items-center w-full px-6 py-2.5">
        {/* Brand Logo */}
        <div className="text-lg font-black tracking-tight text-slate-900 brand-font">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>Cablo</Link>
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          <Link className={getLinkClasses('/')} to="/">Home</Link>
          <Link className={getLinkClasses('/locations')} to="/locations">Locations</Link>
          <Link className={getLinkClasses('/search')} to="/search">Vehicles</Link>
          <Link className={getLinkClasses('/solutions')} to="/solutions">Solutions</Link>
          
          {user && (
            <Link className={getLinkClasses('/bookings')} to="/bookings">My Bookings</Link>
          )}
        </div>
        
        {/* Auth / Account */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden md:block relative">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 rounded-xl transition-all duration-200 cursor-pointer border-none bg-transparent"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center border border-blue-200/50">
                  {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <span className="text-xs font-bold text-slate-700 flex items-center gap-0.5">
                  {user.name.split(' ')[0]}
                  <span className="material-symbols-outlined text-[16px] transition-transform duration-205" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>keyboard_arrow_down</span>
                </span>
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <>
                  {/* Backdrop overlay to close dropdown on click outside */}
                  <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsDropdownOpen(false)} />
                  
                  <div className="absolute right-0 mt-2.5 w-52 bg-white/95 backdrop-blur-md border border-slate-100 rounded-2xl shadow-xl py-2 z-50 animate-fade-in flex flex-col">
                    {/* Header: User Info */}
                    <div className="px-4 py-2 border-b border-slate-50 flex flex-col gap-0.5">
                      <span className="text-xs font-black text-slate-800 tracking-tight leading-none">{user.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold truncate leading-normal">{user.email}</span>
                      <span className="inline-flex self-start mt-1 px-1.5 py-0.5 rounded bg-blue-50 text-[9px] font-black text-blue-600 uppercase tracking-wider">{user.role}</span>
                    </div>

                    {/* Links */}
                    <div className="p-1 flex flex-col gap-0.5">
                      {user.role !== 'admin' && (
                        <Link 
                          to="/profile" 
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-650 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-all"
                        >
                          <span className="material-symbols-outlined text-base">person</span>
                          My Profile
                        </Link>
                      )}
                      
                      <Link 
                        to="/bookings" 
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-650 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-all"
                      >
                        <span className="material-symbols-outlined text-base">receipt_long</span>
                        My Bookings
                      </Link>

                      {user.role === 'admin' && (
                        <Link 
                          to="/admin" 
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-650 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-all"
                        >
                          <span className="material-symbols-outlined text-base">dashboard</span>
                          Admin Panel
                        </Link>
                      )}
                    </div>

                    {/* Footer: Log Out */}
                    <div className="border-t border-slate-50 p-1">
                      <button 
                        onClick={() => { setIsDropdownOpen(false); handleLogout(); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-500 hover:text-red-650 hover:bg-red-50/50 rounded-xl transition-all border-none bg-transparent cursor-pointer text-left"
                      >
                        <span className="material-symbols-outlined text-base text-red-400">logout</span>
                        Log Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link 
              to="/login"
              className="hidden md:block px-4.5 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200"
            >
              Sign In
            </Link>
          )}
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <span className="material-symbols-outlined text-lg block">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-[calc(100%+0.5rem)] left-0 w-full bg-white border border-slate-100 rounded-2xl shadow-xl py-3 px-4 flex flex-col gap-1">
          <Link className={getMobileLinkClasses('/')} to="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
          <Link className={getMobileLinkClasses('/locations')} to="/locations" onClick={() => setIsMobileMenuOpen(false)}>Locations</Link>
          <Link className={getMobileLinkClasses('/search')} to="/search" onClick={() => setIsMobileMenuOpen(false)}>Vehicles</Link>
          <Link className={getMobileLinkClasses('/solutions')} to="/solutions" onClick={() => setIsMobileMenuOpen(false)}>Solutions</Link>
          
          {user && (
            <Link className={getMobileLinkClasses('/bookings')} to="/bookings" onClick={() => setIsMobileMenuOpen(false)}>My Bookings</Link>
          )}
          {user && user.role !== 'admin' && (
            <Link className={getMobileLinkClasses('/profile')} to="/profile" onClick={() => setIsMobileMenuOpen(false)}>My Profile</Link>
          )}

          <div className="h-px bg-slate-100 my-2"></div>
          {user ? (
            <div className="px-4 py-2 space-y-2">
              <p className="text-xs font-semibold text-slate-600">
                Logged in as {user.name}
              </p>
              <button 
                onClick={handleLogout} 
                className="w-full text-left py-1 text-xs font-semibold text-red-600 hover:underline"
              >
                Log Out
              </button>
            </div>
          ) : (
            <Link 
              to="/login" 
              onClick={() => setIsMobileMenuOpen(false)} 
              className="w-full text-left px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-slate-50 rounded-lg"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Navigation;
