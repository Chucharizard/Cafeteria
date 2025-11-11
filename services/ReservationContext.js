import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ReservationContext = createContext();

export const useReservation = () => {
  const context = useContext(ReservationContext);
  if (!context) {
    throw new Error('useReservation must be used within a ReservationProvider');
  }
  return context;
};

export const ReservationProvider = ({ children }) => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReservationsFromStorage();
  }, []);

  useEffect(() => {
    saveReservationsToStorage();
  }, [reservations]);

  const loadReservationsFromStorage = async () => {
    try {
      const savedReservations = await AsyncStorage.getItem('reservations');
      if (savedReservations) {
        setReservations(JSON.parse(savedReservations));
      }
    } catch (error) {
      console.error('Error loading reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveReservationsToStorage = async () => {
    try {
      await AsyncStorage.setItem('reservations', JSON.stringify(reservations));
    } catch (error) {
      console.error('Error saving reservations:', error);
    }
  };

  const makeReservation = async (reservationData) => {
    try {
      const newReservation = {
        id: Date.now().toString(),
        ...reservationData,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      setReservations(prev => [...prev, newReservation]);
      return { success: true, reservation: newReservation };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const cancelReservation = async (reservationId) => {
    try {
      setReservations(prev => 
        prev.map(reservation => 
          reservation.id === reservationId 
            ? { ...reservation, status: 'cancelled' }
            : reservation
        )
      );
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getReservationById = (id) => {
    return reservations.find(reservation => reservation.id === id);
  };

  const getUserReservations = (userId) => {
    return reservations.filter(reservation => reservation.userId === userId);
  };

  const getActiveReservations = (userId) => {
    return reservations.filter(reservation => 
      reservation.userId === userId && 
      reservation.status === 'confirmed' &&
      new Date(reservation.date + ' ' + reservation.time) > new Date()
    );
  };

  const getPastReservations = (userId) => {
    return reservations.filter(reservation => 
      reservation.userId === userId && 
      (reservation.status === 'completed' || 
       (reservation.status === 'confirmed' && 
        new Date(reservation.date + ' ' + reservation.time) < new Date()))
    );
  };

  const updateReservationStatus = (reservationId, newStatus) => {
    setReservations(prev => 
      prev.map(reservation => 
        reservation.id === reservationId 
          ? { ...reservation, status: newStatus }
          : reservation
      )
    );
  };

  // Función para obtener horarios disponibles para una mesa específica
  const getAvailableSlots = (tableId, date) => {
    const allSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
      '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
      '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
      '21:00', '21:30'
    ];

    // Filtrar horarios ya reservados para esa mesa y fecha
    const reservedSlots = reservations
      .filter(reservation => 
        reservation.tableId === tableId && 
        reservation.date === date && 
        reservation.status === 'confirmed'
      )
      .map(reservation => reservation.time);

    return allSlots.filter(slot => !reservedSlots.includes(slot));
  };

  const value = {
    reservations,
    loading,
    makeReservation,
    cancelReservation,
    getReservationById,
    getUserReservations,
    getActiveReservations,
    getPastReservations,
    updateReservationStatus,
    getAvailableSlots,
  };

  return (
    <ReservationContext.Provider value={value}>
      {children}
    </ReservationContext.Provider>
  );
};