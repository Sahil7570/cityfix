import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';
import { getCurrentDeviceLocation } from '../services/locationService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('cityfix_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [userLocation, setUserLocation] = useState(() => {
    const savedLoc = localStorage.getItem('cityfix_user_location');
    return savedLoc ? JSON.parse(savedLoc) : null;
  });
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('cityfix_token');
      if (token) {
        try {
          const res = await API.get('/auth/me');
          setUser(res.data);
          localStorage.setItem('cityfix_user', JSON.stringify(res.data));
          fetchNotifications();
          // If no location saved yet, prompt for location
          if (!localStorage.getItem('cityfix_user_location')) {
            detectAndSaveLocation();
          }
        } catch (err) {
          console.error('Session validation error:', err);
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const detectAndSaveLocation = async () => {
    try {
      const loc = await getCurrentDeviceLocation();
      if (loc && loc.lat && loc.lng) {
        const locObj = { lat: loc.lat, lng: loc.lng, address: loc.address };
        setUserLocation(locObj);
        localStorage.setItem('cityfix_user_location', JSON.stringify(locObj));
        return locObj;
      }
    } catch (err) {
      console.warn('Auto location detection error:', err);
    }
    return null;
  };

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data);
      const unread = res.data.filter(n => !n.read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token, ...userData } = res.data;
    localStorage.setItem('cityfix_token', token);
    localStorage.setItem('cityfix_user', JSON.stringify(userData));
    setUser(userData);
    fetchNotifications();

    // Trigger location prompt modal after login
    setShowLocationModal(true);
    detectAndSaveLocation();

    return userData;
  };

  const register = async (name, email, password, role, phone) => {
    const res = await API.post('/auth/register', { name, email, password, role, phone });
    const { token, ...userData } = res.data;
    localStorage.setItem('cityfix_token', token);
    localStorage.setItem('cityfix_user', JSON.stringify(userData));
    setUser(userData);
    fetchNotifications();

    // Trigger location prompt modal after registration
    setShowLocationModal(true);
    detectAndSaveLocation();

    return userData;
  };

  const logout = () => {
    localStorage.removeItem('cityfix_token');
    localStorage.removeItem('cityfix_user');
    localStorage.removeItem('cityfix_user_location');
    setUser(null);
    setUserLocation(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userLocation,
        setUserLocation,
        detectAndSaveLocation,
        showLocationModal,
        setShowLocationModal,
        loading,
        login,
        register,
        logout,
        notifications,
        unreadCount,
        fetchNotifications
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

