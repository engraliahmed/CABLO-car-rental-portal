import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import SearchResults from './pages/SearchResults';
import VehicleDetails from './pages/VehicleDetails';
import Checkout from './pages/Checkout';
import Locations from './pages/Locations';
import Business from './pages/Business';
import ScrollToTop from './components/ScrollToTop';
import { RentProvider } from './context/RentContext';

function App() {
  return (
    <RentProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-background font-body text-on-surface selection:bg-secondary/30 flex flex-col">
          <Navigation />
          <div className="flex-grow">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/vehicle/:id" element={<VehicleDetails />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/locations" element={<Locations />} />
              <Route path="/business" element={<Business />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </RentProvider>
  );
}

export default App;
