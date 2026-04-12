import React, { createContext, useState, useContext } from 'react';

const RentContext = createContext();

export function RentProvider({ children }) {
  const [searchParams, setSearchParams] = useState({
    location: '',
    pickupDate: '',
    dropoffDate: ''
  });

  const [bookingDetails, setBookingDetails] = useState({
    vehicleId: null,
    totalPrice: 0,
    days: 0,
    protectionAdded: true
  });

  const updateSearchParams = (params) => {
    setSearchParams(prev => ({ ...prev, ...params }));
  };

  const updateBooking = (details) => {
    setBookingDetails(prev => ({ ...prev, ...details }));
  };

  return (
    <RentContext.Provider value={{ searchParams, updateSearchParams, bookingDetails, updateBooking }}>
      {children}
    </RentContext.Provider>
  );
}

export function useRent() {
  return useContext(RentContext);
}
