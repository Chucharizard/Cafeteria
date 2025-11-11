# 📖 Ejemplo de Integración: AuthContext con Supabase

Este archivo muestra cómo actualizar el `AuthContext.js` existente para usar los servicios reales de Supabase.

## 📄 Archivo Original vs. Actualizado

### **Antes (Mock):**
```javascript
const login = async (email, password, type) => {
  try {
    // Mock login - datos hardcodeados
    const mockUser = {
      id: 1,
      nombre: 'Usuario Demo',
      email: email,
    };
    setUser(mockUser);
    setUserType(type);
    await AsyncStorage.setItem('user', JSON.stringify(mockUser));
    await AsyncStorage.setItem('userType', type);
  } catch (error) {
    console.error('Error en login:', error);
  }
};
```

### **Después (Supabase):**
```javascript
import { loginCliente } from './api/clienteService';
import { loginDelivery } from './api/deliveryService';

const login = async (telefono, password, type) => {
  try {
    let result;
    
    // Llamar al servicio correcto según el tipo
    if (type === 'user') {
      result = await loginCliente(telefono, password);
    } else if (type === 'delivery') {
      result = await loginDelivery(telefono, password);
    }

    // Verificar si el login fue exitoso
    if (result.success && result.data) {
      setUser(result.data);
      setUserType(type);
      await AsyncStorage.setItem('user', JSON.stringify(result.data));
      await AsyncStorage.setItem('userType', type);
      return { success: true };
    } else {
      return { success: false, error: result.error || 'Error al iniciar sesión' };
    }
  } catch (error) {
    console.error('Error en login:', error);
    return { success: false, error: 'Error al iniciar sesión' };
  }
};
```

## 📝 AuthContext.js Completo Actualizado

```javascript
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginCliente, registerCliente } from './api/clienteService';
import { loginDelivery, registerDelivery } from './api/deliveryService';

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
      console.error('Error al verificar autenticación:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Login de usuario o repartidor
   * @param {string} telefono - Teléfono del usuario
   * @param {string} password - Contraseña
   * @param {string} type - Tipo: 'user' o 'delivery'
   */
  const login = async (telefono, password, type) => {
    try {
      setLoading(true);
      let result;
      
      // Llamar al servicio correcto según el tipo
      if (type === 'user') {
        result = await loginCliente(telefono, password);
      } else if (type === 'delivery') {
        result = await loginDelivery(telefono, password);
      } else {
        return { success: false, error: 'Tipo de usuario inválido' };
      }

      // Verificar si el login fue exitoso
      if (result.success && result.data) {
        setUser(result.data);
        setUserType(type);
        await AsyncStorage.setItem('user', JSON.stringify(result.data));
        await AsyncStorage.setItem('userType', type);
        return { success: true, data: result.data };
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

  /**
   * Registro de nuevo usuario o repartidor
   * @param {object} userData - Datos del usuario
   * @param {string} type - Tipo: 'user' o 'delivery'
   */
  const register = async (userData, type) => {
    try {
      setLoading(true);
      let result;
      
      // Llamar al servicio correcto según el tipo
      if (type === 'user') {
        result = await registerCliente(userData);
      } else if (type === 'delivery') {
        result = await registerDelivery(userData);
      } else {
        return { success: false, error: 'Tipo de usuario inválido' };
      }

      // Verificar si el registro fue exitoso
      if (result.success && result.data) {
        setUser(result.data);
        setUserType(type);
        await AsyncStorage.setItem('user', JSON.stringify(result.data));
        await AsyncStorage.setItem('userType', type);
        return { success: true, data: result.data };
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

  /**
   * Cerrar sesión
   */
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('userType');
      setUser(null);
      setUserType(null);
      return { success: true };
    } catch (error) {
      console.error('Error en logout:', error);
      return { success: false, error: 'Error al cerrar sesión' };
    }
  };

  /**
   * Actualizar datos del usuario actual
   * @param {object} updatedData - Datos a actualizar
   */
  const updateUser = async (updatedData) => {
    try {
      const updatedUser = { ...user, ...updatedData };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      return { success: true, data: updatedUser };
    } catch (error) {
      console.error('Error en updateUser:', error);
      return { success: false, error: 'Error al actualizar usuario' };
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
```

## 🔄 Uso en LoginScreen.js

### **Actualización del LoginScreen**

```javascript
import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { useAuth } from '../services/AuthContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const LoginScreen = ({ navigation, route }) => {
  const { login } = useAuth();
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Tipo de usuario desde parámetros de navegación
  const userType = route.params?.userType || 'user';

  const handleLogin = async () => {
    // Validaciones
    if (!telefono || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    
    // Llamar a login desde AuthContext
    const result = await login(telefono, password, userType);
    
    setLoading(false);

    if (result.success) {
      // Login exitoso - la navegación se maneja automáticamente
      // por el AppNavigator cuando detecta que user !== null
      console.log('Login exitoso:', result.data);
    } else {
      // Mostrar error
      Alert.alert('Error de Login', result.error || 'Credenciales incorrectas');
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        {userType === 'user' ? 'Iniciar Sesión - Cliente' : 'Iniciar Sesión - Repartidor'}
      </Text>

      <CustomInput
        label="Teléfono"
        value={telefono}
        onChangeText={setTelefono}
        placeholder="Ej: 71234567"
        keyboardType="phone-pad"
      />

      <CustomInput
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        placeholder="Ingresa tu contraseña"
        secureTextEntry
      />

      <CustomButton
        title={loading ? 'Iniciando...' : 'Iniciar Sesión'}
        onPress={handleLogin}
        disabled={loading}
        style={{ marginTop: 20 }}
      />

      <CustomButton
        title="¿No tienes cuenta? Regístrate"
        onPress={() => navigation.navigate('Register', { userType })}
        variant="outline"
        style={{ marginTop: 10 }}
      />
    </View>
  );
};

export default LoginScreen;
```

## 📱 Uso en RegisterScreen.js

```javascript
import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { useAuth } from '../services/AuthContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const RegisterScreen = ({ navigation, route }) => {
  const { register } = useAuth();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [direccion, setDireccion] = useState('');
  const [loading, setLoading] = useState(false);
  
  const userType = route.params?.userType || 'user';

  const handleRegister = async () => {
    // Validaciones
    if (!nombre || !telefono || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    if (telefono.length < 8) {
      Alert.alert('Error', 'El teléfono debe tener al menos 8 dígitos');
      return;
    }

    setLoading(true);

    // Preparar datos según el tipo
    const userData = {
      nombre,
      telefono,
      contrasena: password,
    };

    // Si es cliente, agregar dirección
    if (userType === 'user') {
      userData.direccion = direccion;
      userData.preferenciacontacto = 'WhatsApp';
    }

    // Llamar a register desde AuthContext
    const result = await register(userData, userType);
    
    setLoading(false);

    if (result.success) {
      Alert.alert(
        'Registro Exitoso',
        '¡Tu cuenta ha sido creada!',
        [{ text: 'OK', onPress: () => console.log('Registro completado') }]
      );
      // La navegación se maneja automáticamente
    } else {
      Alert.alert('Error de Registro', result.error || 'No se pudo crear la cuenta');
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        {userType === 'user' ? 'Registro - Cliente' : 'Registro - Repartidor'}
      </Text>

      <CustomInput
        label="Nombre Completo *"
        value={nombre}
        onChangeText={setNombre}
        placeholder="Ej: Juan Pérez"
      />

      <CustomInput
        label="Teléfono *"
        value={telefono}
        onChangeText={setTelefono}
        placeholder="Ej: 71234567"
        keyboardType="phone-pad"
      />

      <CustomInput
        label="Contraseña *"
        value={password}
        onChangeText={setPassword}
        placeholder="Mínimo 6 caracteres"
        secureTextEntry
      />

      {userType === 'user' && (
        <CustomInput
          label="Dirección"
          value={direccion}
          onChangeText={setDireccion}
          placeholder="Ej: Av. Principal 123"
          multiline
        />
      )}

      <CustomButton
        title={loading ? 'Registrando...' : 'Crear Cuenta'}
        onPress={handleRegister}
        disabled={loading}
        style={{ marginTop: 20 }}
      />

      <CustomButton
        title="¿Ya tienes cuenta? Inicia Sesión"
        onPress={() => navigation.navigate('Login', { userType })}
        variant="outline"
        style={{ marginTop: 10 }}
      />
    </View>
  );
};

export default RegisterScreen;
```

## ✅ Checklist de Actualización

Para actualizar completamente el AuthContext:

1. [ ] Copiar el código actualizado de `AuthContext.js`
2. [ ] Actualizar imports en `LoginScreen.js`
3. [ ] Actualizar imports en `RegisterScreen.js`
4. [ ] Probar login con datos reales de Supabase
5. [ ] Probar registro de nuevo usuario
6. [ ] Verificar que logout funciona correctamente
7. [ ] Probar navegación automática después de login

## 🧪 Pruebas

### **Datos de Prueba:**

Crea estos registros en Supabase para testing:

```sql
-- Cliente de prueba
INSERT INTO clientes (nombre, telefono, contrasena, direccion, estado) VALUES
('Test Cliente', '71234567', 'test123', 'Av. Test 123', true);

-- Repartidor de prueba
INSERT INTO delivery (nombre, telefono, estado) VALUES
('Test Delivery', '72345678', true);
```

### **Flujo de Prueba:**

1. Abre la app
2. Selecciona "Cliente" o "Repartidor"
3. Ingresa:
   - **Cliente**: Tel: `71234567`, Pass: `test123`
   - **Repartidor**: Tel: `72345678`, Pass: (cualquiera por ahora)
4. Verifica que se guarda en AsyncStorage
5. Cierra y reabre la app → debe mantener sesión
6. Haz logout → debe limpiar todo

---

**Próximo archivo a actualizar**: `CartContext.js` → Ver `SUPABASE_INTEGRATION.md` para más detalles.
