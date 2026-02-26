'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Booking, Court, MOCK_COURTS, MOCK_USERS } from '@/lib/types';
import { toast } from 'sonner';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  users: User[];
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => Booking;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  updateBooking: (id: string, booking: Partial<Booking>) => void;
  courts: Court[];
  addCourt: (court: Omit<Court, 'id'>) => void;
  updateCourt: (id: string, court: Partial<Court>) => void;
  deleteCourt: (id: string) => void;
  updateUserRole: (id: string, role: User['role']) => void;
  deleteUser: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [courts, setCourts] = useState<Court[]>(MOCK_COURTS);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('court_user');
    const savedBookings = localStorage.getItem('court_bookings');
    const savedCourts = localStorage.getItem('court_data');
    const savedUsers = localStorage.getItem('court_users');
    
    // Use a microtask to avoid synchronous setState warning
    queueMicrotask(() => {
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
      }
      if (savedBookings) {
        const parsed = JSON.parse(savedBookings);
        setBookings(parsed);
      }
      if (savedCourts) {
        const parsed = JSON.parse(savedCourts);
        setCourts(parsed);
      }
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        setUsers(parsed);
      }
    });
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (user) localStorage.setItem('court_user', JSON.stringify(user));
    else localStorage.removeItem('court_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('court_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('court_data', JSON.stringify(courts));
  }, [courts]);

  useEffect(() => {
    localStorage.setItem('court_users', JSON.stringify(users));
  }, [users]);

  const addBooking = (newBooking: Omit<Booking, 'id' | 'createdAt'>) => {
    const booking: Booking = {
      ...newBooking,
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [...prev, booking]);
    toast.success('Booking confirmed!');
    return booking;
  };

  const cancelBooking = (id: string) => {
    setBookings((prev) => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    toast.info('Booking cancelled.');
  };

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    setBookings((prev) => prev.map(b => b.id === id ? { ...b, status } : b));
    toast.success(`Booking status updated to ${status}`);
  };

  const updateBooking = (id: string, updatedFields: Partial<Booking>) => {
    setBookings((prev) => prev.map(b => b.id === id ? { ...b, ...updatedFields } : b));
    toast.success('Booking updated successfully!');
  };

  const addCourt = (newCourt: Omit<Court, 'id'>) => {
    const court: Court = {
      ...newCourt,
      id: Math.random().toString(36).substr(2, 9),
    };
    setCourts((prev) => [...prev, court]);
    toast.success('Court added successfully!');
  };

  const updateCourt = (id: string, updatedFields: Partial<Court>) => {
    setCourts((prev) => prev.map(c => c.id === id ? { ...c, ...updatedFields } : c));
    toast.success('Court updated successfully!');
  };

  const deleteCourt = (id: string) => {
    setCourts((prev) => prev.filter(c => c.id !== id));
    toast.success('Court deleted successfully!');
  };

  const updateUserRole = (id: string, role: User['role']) => {
    setUsers((prev) => prev.map(u => u.id === id ? { ...u, role } : u));
    toast.success(`User role updated to ${role}`);
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter(u => u.id !== id));
    toast.success('User deleted successfully!');
  };

  return (
    <AppContext.Provider value={{ 
      user, setUser, users, bookings, addBooking, cancelBooking, updateBookingStatus, updateBooking,
      courts, addCourt, updateCourt, deleteCourt, updateUserRole, deleteUser 
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
