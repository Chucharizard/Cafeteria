import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginCliente, registerCliente, updateClienteProfile } from './api/clienteService';
import { loginDelivery, registerDelivery, updateDeliveryProfile } from './api/deliveryService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState(null); // 'user' or 'delivery'

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const userTypeData = await AsyncStorage.getItem('userType');
      
      if (userData && userTypeData) {
        setUser(JSON.parse(userData));
        setUserType(userTypeData);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (telefono, password, type) => {
    try {
      setLoading(true);
      let result;
      
      // Llamar al servicio correcto según el tipo de usuario
      if (type === 'user') {
        result = await loginCliente(telefono, password);
      } else if (type === 'delivery') {
        result = await loginDelivery(telefono, password);
      } else {
        return { success: false, error: 'Tipo de usuario inválido' };
      }

      // Verificar si el login fue exitoso
      if (result.success && result.data) {
        const userData = {
          ...result.data,
          profileImage: null,
          activityLog: [],
          favorites: [],
          orders: [],
        };
        
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        await AsyncStorage.setItem('userType', type);
        
        setUser(userData);
        setUserType(type);
        
        return { success: true, data: userData };
      } else {
        return { success: false, error: result.error || 'Error al iniciar sesión' };
      }
    } catch (error) {
      console.error('Error en login:', error);
      return { success: false, error: 'Error al iniciar sesión' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData, type) => {
    try {
      setLoading(true);
      let result;
      
      // Llamar al servicio correcto según el tipo de usuario
      if (type === 'user') {
        result = await registerCliente(userData);
      } else if (type === 'delivery') {
        result = await registerDelivery(userData);
      } else {
        return { success: false, error: 'Tipo de usuario inválido' };
      }

      // Verificar si el registro fue exitoso
      if (result.success && result.data) {
        const newUser = {
          ...result.data,
          profileImage: null,
          activityLog: [],
          favorites: [],
          orders: [],
        };
        
        await AsyncStorage.setItem('user', JSON.stringify(newUser));
        await AsyncStorage.setItem('userType', type);
        
        setUser(newUser);
        setUserType(type);
        
        return { success: true, data: newUser };
      } else {
        return { success: false, error: result.error || 'Error al registrar usuario' };
      }
    } catch (error) {
      console.error('Error en register:', error);
      return { success: false, error: 'Error al registrar usuario' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('userType');
      setUser(null);
      setUserType(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const updateUser = async (updatedData) => {
    try {
      setLoading(true);
      let result;
      
      // Llamar al servicio correcto según el tipo de usuario
      if (userType === 'user') {
        result = await updateClienteProfile(user.id, updatedData);
      } else if (userType === 'delivery') {
        result = await updateDeliveryProfile(user.id, updatedData);
      } else {
        return { success: false, error: 'Tipo de usuario inválido' };
      }

      // Si la actualización fue exitosa, actualizar el estado local
      if (result.success && result.data) {
        const updatedUser = { ...user, ...result.data };
        await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true, data: updatedUser };
      } else {
        return { success: false, error: result.error || 'Error al actualizar perfil' };
      }
    } catch (error) {
      console.error('Error en updateUser:', error);
      return { success: false, error: 'Error al actualizar perfil' };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    userType,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
