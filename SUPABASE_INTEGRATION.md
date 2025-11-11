# 🔗 Integración con Supabase

## 📋 Resumen

Este documento describe la integración completa de la aplicación móvil de Cafetería con **Supabase** como backend. La aplicación ahora está preparada para conectarse a una base de datos PostgreSQL en Supabase y gestionar todas las operaciones de clientes, repartidores, productos, pedidos y reservas.

---

## 🎯 Características Implementadas

### ✅ **Servicios de API Creados**

1. **Cliente Service** (`services/api/clienteService.js`)
   - Login y registro de clientes
   - Gestión de perfil
   - Historial de pedidos y reservas
   - Notificaciones

2. **Delivery Service** (`services/api/deliveryService.js`)
   - Login y registro de repartidores
   - Pedidos disponibles y activos
   - Actualización de estados
   - Estadísticas y ganancias

3. **Productos Service** (`services/api/productosService.js`)
   - Catálogo de productos y categorías
   - Búsqueda y filtros
   - Gestión de promociones
   - Cálculo de precios con descuentos

4. **Pedidos Service** (`services/api/pedidosService.js`)
   - Creación de pedidos web
   - Consulta y seguimiento
   - Cancelación y actualización
   - Estadísticas de compras

5. **Reservas Service** (`services/api/reservasService.js`)
   - Gestión de mesas
   - Creación y cancelación de reservas
   - Verificación de disponibilidad
   - Horarios disponibles

---

## 🚀 Configuración Inicial

### **Paso 1: Obtener Credenciales de Supabase**

1. Ve a [https://supabase.com](https://supabase.com) y crea una cuenta (o inicia sesión)
2. Crea un nuevo proyecto en Supabase
3. Espera a que el proyecto se inicialice (2-3 minutos)
4. Ve a **Settings** → **API**
5. Copia los siguientes valores:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public key**: Una clave larga que empieza con `eyJ...`

### **Paso 2: Configurar las Credenciales en la App**

Abre el archivo `config/supabase.js` y reemplaza:

```javascript
const SUPABASE_URL = 'TU_SUPABASE_URL_AQUI'; 
const SUPABASE_ANON_KEY = 'TU_SUPABASE_ANON_KEY_AQUI';
```

Con tus credenciales reales:

```javascript
const SUPABASE_URL = 'https://xxxxxxxxxxxxx.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

### **Paso 3: Verificar la Estructura de la Base de Datos**

Tu base de datos en Supabase debe tener las siguientes tablas (ya deberían estar creadas según `bdInfo.md`):

#### **Tablas Principales:**
- `clientes` - Información de clientes
- `delivery` - Información de repartidores
- `productos` - Catálogo de productos
- `categorias` - Categorías de productos
- `mesas` - Mesas del restaurante
- `pedidosweb` - Pedidos realizados desde la app
- `detallepedidoweb` - Detalles/items de cada pedido
- `reservas` - Reservas de mesas
- `promociones` - Ofertas y descuentos
- `promocionproducto` - Relación productos-promociones
- `pagosonline` - Registros de pagos
- `notificaciones` - Notificaciones para usuarios

Si alguna tabla falta, créala siguiendo la estructura de `bdInfo.md`.

---

## 📱 Uso de los Servicios

### **Ejemplo 1: Login de Cliente**

```javascript
import { loginCliente } from './services/api/clienteService';

const handleLogin = async () => {
  const result = await loginCliente('59123456', 'password123');
  
  if (result.success) {
    console.log('Cliente logueado:', result.data);
    // result.data contiene: { id, nombre, telefono, direccion, ... }
  } else {
    console.error('Error:', result.error);
  }
};
```

### **Ejemplo 2: Obtener Productos**

```javascript
import { getAllProductos } from './services/api/productosService';

const cargarProductos = async () => {
  const result = await getAllProductos();
  
  if (result.success) {
    console.log('Productos:', result.data);
    // result.data es un array de productos con sus categorías
  } else {
    console.error('Error:', result.error);
  }
};
```

### **Ejemplo 3: Crear un Pedido**

```javascript
import { crearPedidoWeb } from './services/api/pedidosService';

const realizarPedido = async () => {
  const pedidoData = {
    clienteid: 1,
    metodopago: 'Tarjeta',
    tipopedido: 'Delivery',
    direccionentrega: 'Av. Principal 123',
    notas: 'Sin cebolla',
  };

  const items = [
    { id: 1, nombre: 'Cappuccino', precio: 15.50, quantity: 2 },
    { id: 5, nombre: 'Croissant', precio: 8.00, quantity: 1 },
  ];

  const result = await crearPedidoWeb(pedidoData, items);
  
  if (result.success) {
    console.log('Pedido creado:', result.data);
    // result.data contiene el pedido completo con ID
  } else {
    console.error('Error:', result.error);
  }
};
```

### **Ejemplo 4: Delivery - Obtener Pedidos Disponibles**

```javascript
import { getAvailableOrders } from './services/api/deliveryService';

const cargarPedidosDisponibles = async () => {
  const result = await getAvailableOrders();
  
  if (result.success) {
    console.log('Pedidos disponibles:', result.data);
    // result.data contiene pedidos sin asignar
  } else {
    console.error('Error:', result.error);
  }
};
```

---

## 🔄 Integración con Contexts

### **AuthContext**

Actualiza `services/AuthContext.js` para usar los servicios reales:

```javascript
import { loginCliente, registerCliente } from './api/clienteService';
import { loginDelivery, registerDelivery } from './api/deliveryService';

const login = async (email, password, type) => {
  try {
    let result;
    
    if (type === 'user') {
      result = await loginCliente(email, password);
    } else {
      result = await loginDelivery(email, password);
    }

    if (result.success) {
      setUser(result.data);
      setUserType(type);
      await AsyncStorage.setItem('user', JSON.stringify(result.data));
      await AsyncStorage.setItem('userType', type);
    }
    
    return result;
  } catch (error) {
    console.error('Error en login:', error);
    return { success: false, error: 'Error al iniciar sesión' };
  }
};
```

### **CartContext**

Integra con el servicio de pedidos:

```javascript
import { crearPedidoWeb } from './api/pedidosService';

const checkout = async (clienteId, paymentMethod, deliveryAddress) => {
  const pedidoData = {
    clienteid: clienteId,
    metodopago: paymentMethod,
    tipopedido: 'Delivery',
    direccionentrega: deliveryAddress,
  };

  const result = await crearPedidoWeb(pedidoData, cartItems);
  
  if (result.success) {
    clearCart();
    return result;
  }
  
  return { success: false, error: 'Error al procesar pedido' };
};
```

### **OrderContext**

Reemplaza datos mock con consultas reales:

```javascript
import { getPedidosByCliente, getPedidosActivos } from './api/pedidosService';

const loadOrders = async (clienteId) => {
  const result = await getPedidosByCliente(clienteId);
  
  if (result.success) {
    setOrders(result.data);
  }
};
```

### **ReservationContext**

Usa el servicio de reservas:

```javascript
import { crearReserva, getReservasByCliente, cancelarReserva } from './api/reservasService';

const makeReservation = async (reservationData) => {
  const result = await crearReserva(reservationData);
  return result;
};
```

---

## 🗂️ Estructura de Archivos

```
ProyectoCafeteria/
├── config/
│   └── supabase.js              # Configuración de Supabase
├── services/
│   ├── api/
│   │   ├── clienteService.js    # Servicios de clientes
│   │   ├── deliveryService.js   # Servicios de delivery
│   │   ├── productosService.js  # Servicios de productos
│   │   ├── pedidosService.js    # Servicios de pedidos
│   │   └── reservasService.js   # Servicios de reservas
│   ├── AuthContext.js           # Contexto de autenticación
│   ├── CartContext.js           # Contexto del carrito
│   ├── OrderContext.js          # Contexto de pedidos
│   └── ReservationContext.js    # Contexto de reservas
└── screens/
    ├── LoginScreen.js
    ├── HomeScreen.js
    ├── MenuScreen.js
    ├── CartScreen.js
    ├── OrdersScreen.js
    ├── ReservationsScreen.js
    ├── DeliveryHomeScreen.js
    └── ...
```

---

## 🔒 Seguridad y Mejores Prácticas

### **1. Row Level Security (RLS) en Supabase**

Es **altamente recomendado** habilitar RLS en Supabase:

1. Ve a **Authentication** → **Policies** en tu proyecto Supabase
2. Para cada tabla, crea políticas que permitan:
   - **Clientes**: Solo ver/modificar sus propios datos
   - **Delivery**: Solo ver pedidos asignados a ellos
   - **Productos**: Lectura pública, escritura solo para administradores

Ejemplo de política para `clientes`:

```sql
-- Clientes solo pueden ver sus propios datos
CREATE POLICY "Clientes pueden ver sus datos" ON clientes
  FOR SELECT
  USING (auth.uid() = id::text);
```

### **2. Validación de Datos**

Todos los servicios incluyen validación básica. Añade validaciones adicionales según necesites:

```javascript
// Ejemplo: Validar teléfono boliviano
const validarTelefono = (telefono) => {
  return /^[67]\d{7}$/.test(telefono);
};
```

### **3. Manejo de Errores**

Todos los servicios devuelven un objeto con estructura consistente:

```javascript
{
  success: boolean,
  data: object | array | null,
  error: string | null
}
```

Siempre verifica `success` antes de usar `data`.

### **4. Contraseñas**

**⚠️ IMPORTANTE**: La tabla `clientes` actualmente almacena contraseñas en **texto plano**. Para producción:

1. **Opción A**: Usa Supabase Auth (recomendado)
   ```javascript
   import { supabase } from '../config/supabase';
   const { user, error } = await supabase.auth.signUp({
     email: 'user@example.com',
     password: 'password123',
   });
   ```

2. **Opción B**: Hashea contraseñas con bcrypt antes de guardar
   ```bash
   npm install bcryptjs
   ```
   
   ```javascript
   import bcrypt from 'bcryptjs';
   const hashedPassword = await bcrypt.hash(password, 10);
   ```

---

## 🧪 Testing

### **Prueba de Conexión**

Crea un archivo `test/testSupabase.js`:

```javascript
import { supabase } from '../config/supabase';

const testConnection = async () => {
  try {
    const { data, error } = await supabase
      .from('categorias')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Error de conexión:', error);
    } else {
      console.log('✅ Conexión exitosa a Supabase');
      console.log('Datos de prueba:', data);
    }
  } catch (err) {
    console.error('❌ Error:', err);
  }
};

testConnection();
```

Ejecuta: `node test/testSupabase.js`

---

## 📊 Datos de Prueba

Para probar la app, crea datos de prueba en Supabase:

### **1. Categorías**
```sql
INSERT INTO categorias (nombre, estado) VALUES
('Bebidas Calientes', true),
('Bebidas Frías', true),
('Panadería', true),
('Postres', true);
```

### **2. Productos**
```sql
INSERT INTO productos (nombre, precio, categoriaid, estado, descripcion) VALUES
('Cappuccino', 15.50, 1, true, 'Café espresso con leche vaporizada'),
('Americano', 12.00, 1, true, 'Café negro americano'),
('Croissant', 8.00, 3, true, 'Croissant francés recién horneado');
```

### **3. Cliente de Prueba**
```sql
INSERT INTO clientes (nombre, telefono, contrasena, estado) VALUES
('Test User', '71234567', 'password123', true);
```

### **4. Repartidor de Prueba**
```sql
INSERT INTO delivery (nombre, telefono, estado) VALUES
('Test Delivery', '72345678', true);
```

---

## 🚦 Estados y Flujos

### **Estados de Pedidos**
1. **Pendiente**: Pedido recién creado
2. **En Preparación**: Cocina preparando el pedido
3. **Listo**: Pedido listo para entrega/recoger
4. **En Camino**: Repartidor en camino
5. **Entregado**: Pedido completado
6. **Cancelado**: Pedido cancelado

### **Flujo Típico - Cliente**
```
1. Login → 2. Ver Menú → 3. Agregar al Carrito → 
4. Checkout → 5. Crear Pedido → 6. Seguimiento
```

### **Flujo Típico - Delivery**
```
1. Login → 2. Ver Pedidos Disponibles → 3. Aceptar Pedido → 
4. Actualizar a "En Camino" → 5. Completar Entrega
```

---

## 🆘 Solución de Problemas

### **Error: "Invalid API key"**
- Verifica que copiaste correctamente `SUPABASE_URL` y `SUPABASE_ANON_KEY`
- Asegúrate de que el proyecto en Supabase esté activo

### **Error: "relation 'productos' does not exist"**
- La tabla no existe en Supabase
- Crea las tablas según la estructura de `bdInfo.md`

### **Error: "No rows returned"**
- La tabla existe pero está vacía
- Inserta datos de prueba

### **Error de CORS en desarrollo web**
- Supabase permite CORS por defecto
- Si usas dominio custom, configúralo en Supabase Settings → API

---

## 📚 Recursos Adicionales

- **Documentación Supabase**: https://supabase.com/docs
- **Supabase JavaScript Client**: https://supabase.com/docs/reference/javascript
- **PostgreSQL Docs**: https://www.postgresql.org/docs/

---

## ✅ Checklist de Implementación

- [x] Instalar `@supabase/supabase-js`
- [x] Configurar credenciales en `config/supabase.js`
- [x] Crear servicios de API (Cliente, Delivery, Productos, Pedidos, Reservas)
- [ ] Actualizar `AuthContext` con servicios reales
- [ ] Actualizar `CartContext` con servicios reales
- [ ] Actualizar `OrderContext` con servicios reales
- [ ] Actualizar `ReservationContext` con servicios reales
- [ ] Actualizar screens para usar datos reales
- [ ] Insertar datos de prueba en Supabase
- [ ] Habilitar Row Level Security (RLS)
- [ ] Implementar hash de contraseñas
- [ ] Probar flujos completos (login, pedido, entrega)

---

## 🎉 ¡Próximos Pasos!

1. **Configura tus credenciales** en `config/supabase.js`
2. **Crea las tablas** en Supabase (si no existen)
3. **Inserta datos de prueba** para testing
4. **Actualiza los Contexts** para usar servicios reales
5. **Prueba la app** con datos reales

¡Tu app ahora está lista para conectarse a Supabase! 🚀

---

**Fecha de creación**: 11 de noviembre de 2025  
**Versión**: 1.0.0
