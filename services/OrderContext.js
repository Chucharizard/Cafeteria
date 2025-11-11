import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Generar datos de ejemplo para el usuario actual
  const generateMockOrders = (userId) => [
    {
      id: 'ORD001',
      userId: userId,
      type: 'delivery',
      items: [
        { id: 1, name: 'Cappuccino Cremoso', quantity: 2, price: 30.00 },
        { id: 3, name: 'Croissant de Mantequilla', quantity: 1, price: 20.00 }
      ],
      subtotal: 80.00,
      deliveryFee: 20.00,
      tax: 10.00,
      total: 110.00,
      status: 'delivered',
      customerName: user?.name || 'Juan Pérez',
      customerPhone: user?.phone || '+1234567890',
      deliveryAddress: 'Calle Principal 123, Ciudad',
      paymentMethod: 'card',
      createdAt: '2024-01-15T10:30:00Z',
      deliveredAt: '2024-01-15T11:15:00Z'
    },
    {
      id: 'ORD002',
      userId: userId,
      type: 'pickup',
      items: [
        { id: 2, name: 'Espresso Tradicional', quantity: 1, price: 25.00 }
      ],
      subtotal: 25.00,
      deliveryFee: 0,
      tax: 2.50,
      total: 27.50,
      status: 'ready',
      customerName: user?.name || 'Juan Pérez',
      customerPhone: user?.phone || '+1234567890',
      paymentMethod: 'cash',
      createdAt: '2024-01-16T14:20:00Z'
    },
    {
      id: 'ORD003',
      userId: userId,
      type: 'delivery',
      items: [
        { id: 4, name: 'Latte Vainilla', quantity: 1, price: 35.00 },
        { id: 5, name: 'Sandwich Club', quantity: 1, price: 50.00 },
        { id: 6, name: 'Cheesecake de Fresa', quantity: 1, price: 38.00 }
      ],
      subtotal: 123.00,
      deliveryFee: 0, // Envío gratis por pedido mayor a Bs 100
      tax: 12.30,
      total: 135.30,
      status: 'preparing',
      customerName: user?.name || 'Juan Pérez',
      customerPhone: user?.phone || '+1234567890',
      deliveryAddress: 'Av. Libertad 456, Apartamento 3B',
      paymentMethod: 'card',
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(), // Hace 15 minutos
    },
    {
      id: 'ORD004',
      userId: userId,
      type: 'pickup',
      items: [
        { id: 1, name: 'Cappuccino Cremoso', quantity: 3, price: 30.00 },
        { id: 3, name: 'Croissant de Mantequilla', quantity: 2, price: 20.00 }
      ],
      subtotal: 130.00,
      deliveryFee: 0,
      tax: 13.00,
      total: 143.00,
      status: 'pending',
      customerName: user?.name || 'Juan Pérez',
      customerPhone: user?.phone || '+1234567890',
      paymentMethod: 'card',
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(), // Hace 5 minutos
    },
    {
      id: 'ORD005',
      userId: userId,
      type: 'delivery',
      items: [
        { id: 2, name: 'Espresso Tradicional', quantity: 2, price: 25.00 },
        { id: 6, name: 'Cheesecake de Fresa', quantity: 2, price: 38.00 }
      ],
      subtotal: 126.00,
      deliveryFee: 0,
      tax: 12.60,
      total: 138.60,
      status: 'delivering',
      customerName: user?.name || 'Juan Pérez',
      customerPhone: user?.phone || '+1234567890',
      deliveryAddress: 'Calle de los Rosales 789',
      paymentMethod: 'cash',
      createdAt: new Date(Date.now() - 45 * 60000).toISOString(), // Hace 45 minutos
    },
    {
      id: 'ORD006',
      userId: userId,
      type: 'delivery',
      items: [
        { id: 4, name: 'Latte Vainilla', quantity: 1, price: 35.00 }
      ],
      subtotal: 35.00,
      deliveryFee: 20.00,
      tax: 5.50,
      total: 60.50,
      status: 'cancelled',
      customerName: user?.name || 'Juan Pérez',
      customerPhone: user?.phone || '+1234567890',
      deliveryAddress: 'Plaza Central 101',
      paymentMethod: 'card',
      cancellationReason: 'Cancelado por el cliente',
      createdAt: '2024-01-14T16:30:00Z',
      cancelledAt: '2024-01-14T16:35:00Z'
    }
  ];

  useEffect(() => {
    // Generar pedidos para el usuario actual cuando esté disponible
    if (user?.id) {
      const mockOrders = generateMockOrders(user.id);
      setOrders(mockOrders);
    }
  }, [user]);

  const createOrder = async (orderData) => {
    try {
      const newOrder = {
        id: `ORD${Date.now()}`,
        ...orderData,
        status: 'pending',
        createdAt: new Date().toISOString(),
        estimatedDeliveryTime: new Date(Date.now() + 30 * 60000).toISOString(), // 30 minutos
      };

      setOrders(prev => [newOrder, ...prev]);
      return { success: true, order: newOrder };
    } catch (error) {
      console.error('Error creating order:', error);
      return { success: false, error: error.message || 'Error al crear el pedido' };
    }
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => 
      prev.map(order => 
        order.id === orderId 
          ? { ...order, status: newStatus, updatedAt: new Date().toISOString() }
          : order
      )
    );
  };

  const getOrderById = (id) => {
    return orders.find(order => order.id === id);
  };

  const getUserOrders = (userId) => {
    return orders.filter(order => order.userId === userId);
  };

  const getActiveOrders = (userId) => {
    return orders.filter(order => 
      order.userId === userId && 
      ['pending', 'preparing', 'ready', 'delivering'].includes(order.status)
    );
  };

  const getPastOrders = (userId) => {
    return orders.filter(order => 
      order.userId === userId && 
      ['delivered', 'cancelled'].includes(order.status)
    );
  };

  const getDeliveryOrders = () => {
    return orders.filter(order => 
      order.type === 'delivery' && 
      ['ready', 'delivering'].includes(order.status)
    );
  };

  const assignDeliveryPerson = (orderId, deliveryPersonId) => {
    setOrders(prev => 
      prev.map(order => 
        order.id === orderId 
          ? { 
              ...order, 
              deliveryPersonId, 
              status: 'delivering',
              deliveryStartTime: new Date().toISOString() 
            }
          : order
      )
    );
  };

  const completeDelivery = (orderId, rating = null, tip = 0) => {
    setOrders(prev => 
      prev.map(order => 
        order.id === orderId 
          ? { 
              ...order, 
              status: 'delivered',
              deliveryCompletedTime: new Date().toISOString(),
              rating,
              tip 
            }
          : order
      )
    );
  };

  const cancelOrder = (orderId, reason = '') => {
    setOrders(prev => 
      prev.map(order => 
        order.id === orderId 
          ? { 
              ...order, 
              status: 'cancelled',
              cancelledAt: new Date().toISOString(),
              cancellationReason: reason 
            }
          : order
      )
    );
  };

  const value = {
    orders,
    loading,
    createOrder,
    updateOrderStatus,
    getOrderById,
    getUserOrders,
    getActiveOrders,
    getPastOrders,
    getDeliveryOrders,
    assignDeliveryPerson,
    completeDelivery,
    cancelOrder,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};