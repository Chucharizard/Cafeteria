import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCartFromStorage();
  }, []);

  useEffect(() => {
    saveCartToStorage();
  }, [cartItems]);

  const loadCartFromStorage = async () => {
    try {
      const savedCart = await AsyncStorage.getItem('cart');
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCartToStorage = async () => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };

  const addToCart = (product, quantity = 1, customizations = []) => {
    setCartItems(prev => {
      const existingItemIndex = prev.findIndex(
        item => item.id === product.id && 
        JSON.stringify(item.customizations) === JSON.stringify(customizations)
      );

      if (existingItemIndex >= 0) {
        // Si el producto ya existe con las mismas personalizaciones, aumentar cantidad
        const updatedItems = [...prev];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + quantity
        };
        return updatedItems;
      } else {
        // Agregar nuevo producto al carrito
        const newItem = {
          id: product.id,
          name: product.name,
          price: product.isOffer ? product.offerPrice : product.price,
          image: product.image,
          quantity,
          customizations,
          originalPrice: product.price,
          isOffer: product.isOffer,
        };
        return [...prev, newItem];
      }
    });
  };

  const removeFromCart = (itemId, customizations = []) => {
    setCartItems(prev => 
      prev.filter(item => 
        !(item.id === itemId && 
          JSON.stringify(item.customizations) === JSON.stringify(customizations))
      )
    );
  };

  const updateQuantity = (itemId, newQuantity, customizations = []) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId, customizations);
      return;
    }

    setCartItems(prev =>
      prev.map(item =>
        item.id === itemId && 
        JSON.stringify(item.customizations) === JSON.stringify(customizations)
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const getDeliveryFee = () => {
    const subtotal = getSubtotal();
    return subtotal > 100 ? 0 : 20;
  };

  const getTax = () => {
    return getSubtotal() * 0.1; // 10% tax
  };

  const getFinalTotal = () => {
    return getSubtotal() + getDeliveryFee() + getTax();
  };

  const value = {
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    getSubtotal,
    getDeliveryFee,
    getTax,
    getFinalTotal,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
