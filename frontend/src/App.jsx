import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import { RentProvider } from './context/RentContext';

// Lazy load all pages — each page only loads when navigated to
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const SearchResults = React.lazy(() => import('./pages/SearchResults'));
const VehicleDetails = React.lazy(() => import('./pages/VehicleDetails'));
const Checkout = React.lazy(() => import('./pages/Checkout'));
const Locations = React.lazy(() => import('./pages/Locations'));
const Solutions = React.lazy(() => import('./pages/Solutions'));
const AuthPages = React.lazy(() => import('./pages/AuthPages'));
const MyBookings = React.lazy(() => import('./pages/MyBookings'));
const Profile = React.lazy(() => import('./pages/Profile'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const TermsConditions = React.lazy(() => import('./pages/TermsConditions'));

// Minimal loading spinner for page transitions
function PageLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50/50">
      <div className="w-8 h-8 border-3 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-bold text-[10px] mt-3 tracking-widest uppercase">Loading</p>
    </div>
  );
}

// Error Boundary to prevent white-screen crashes
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-8">
          <span className="material-symbols-outlined text-red-400 text-5xl">error</span>
          <h2 className="text-xl font-black text-slate-900 mt-4">Something went wrong</h2>
          <p className="text-slate-500 text-sm mt-2 max-w-md">An unexpected error occurred. Please refresh the page to continue.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-background font-body text-on-surface selection:bg-secondary/30 flex flex-col">
      {!isAdminPage && <Navigation />}
      <div className="flex-grow">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/vehicle/:id" element={<VehicleDetails />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/locations" element={<Locations />} />
            <Route path="/solutions" element={<Solutions />} />
            <Route path="/login" element={<AuthPages />} />
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsConditions />} />
          </Routes>
        </Suspense>
      </div>
      {!isAdminPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <RentProvider>
        <Router>
          <ScrollToTop />
          <AppContent />
        </Router>
      </RentProvider>
    </ErrorBoundary>
  );
}

export default App;

