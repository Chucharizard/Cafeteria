import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './services/AuthContext';
import { CartProvider } from './services/CartContext';
import { ReservationProvider } from './services/ReservationContext';
import { OrderProvider } from './services/OrderContext';
import Navigation from './navigation/AppNavigator';
import { Colors } from './constants/Theme';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ReservationProvider>
          <OrderProvider>
            <Navigation />
            <StatusBar style="dark" backgroundColor={Colors.background} />
          </OrderProvider>
        </ReservationProvider>
      </CartProvider>
    </AuthProvider>
  );
}
