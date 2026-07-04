import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import Toast from '../components/Toast';
import { API_BASE_URL } from '../config';

const RentContext = createContext();

export function RentProvider({ children }) {
  // Load token and user session if saved
  const [token, setToken] = useState(() => localStorage.getItem('cablo_token') || null);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('cablo_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [searchParams, setSearchParams] = useState(() => {
    const saved = sessionStorage.getItem('cablo_search_params');
    return saved ? JSON.parse(saved) : {
      location: '',
      pickupDate: '',
      dropoffDate: ''
    };
  });

  const [bookingDetails, setBookingDetails] = useState(() => {
    const saved = sessionStorage.getItem('cablo_booking_details');
    return saved ? JSON.parse(saved) : {
      vehicleId: null,
      totalPrice: 0,
      days: 0,
      protectionAdded: true,
      extras: []
    };
  });

  const [toast, setToast] = useState(null);

  const triggerToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  const logoutUser = useCallback(async () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('cablo_token');
    localStorage.removeItem('cablo_user');
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.error('Server logout request failed:', err);
    }
  }, []);

  // Verify token with backend on startup
  useEffect(() => {
    const verifySession = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          credentials: 'include'
        });
        const data = await res.json();
        if (res.ok) {
          setUser(data.user);
          localStorage.setItem('cablo_user', JSON.stringify(data.user));
        } else {
          logoutUser();
        }
      } catch (err) {
        console.error('Session verification failed:', err);
      }
    };

    verifySession();
  }, [token, logoutUser]);

  const updateSearchParams = useCallback((params) => {
    setSearchParams(prev => {
      const next = { ...prev, ...params };
      sessionStorage.setItem('cablo_search_params', JSON.stringify(next));
      return next;
    });
  }, []);

  const updateBooking = useCallback((details) => {
    setBookingDetails(prev => {
      const next = { ...prev, ...details };
      sessionStorage.setItem('cablo_booking_details', JSON.stringify(next));
      return next;
    });
  }, []);

  const loginUser = useCallback((userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('cablo_token', userToken);
    localStorage.setItem('cablo_user', JSON.stringify(userData));
  }, []);

  const value = useMemo(() => ({
    searchParams,
    updateSearchParams,
    bookingDetails,
    updateBooking,
    user,
    token,
    loginUser,
    logoutUser,
    triggerToast,
    toast
  }), [searchParams, bookingDetails, user, token, updateSearchParams, updateBooking, loginUser, logoutUser, triggerToast, toast]);

  return (
    <RentContext.Provider value={value}>
      {children}
      <Toast toast={toast} onClose={clearToast} />
    </RentContext.Provider>
  );
}

export default RentContext;

export function useRent() {
  return useContext(RentContext);
}
