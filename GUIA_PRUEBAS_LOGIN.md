# 🧪 GUÍA DE PRUEBAS - LOGIN CON SUPABASE

## ✅ Estado Actual de la Integración

### Completado (100%)
- ✅ `config/supabase.js` - Cliente configurado con credenciales reales
- ✅ `services/api/clienteService.js` - 10 funciones para clientes
- ✅ `services/api/deliveryService.js` - 11 funciones para delivery
- ✅ `services/api/productosService.js` - 10 funciones para productos
- ✅ `services/api/pedidosService.js` - 8 funciones para pedidos
- ✅ `services/api/reservasService.js` - 11 funciones para reservas
- ✅ **`services/AuthContext.js` - Integración completa (4/4 funciones)**
  - ✅ `login()` - Usa `loginCliente()` o `loginDelivery()`
  - ✅ `register()` - Usa `registerCliente()` o `registerDelivery()`
  - ✅ `logout()` - Limpia AsyncStorage
  - ✅ `updateUser()` - Usa `updateClienteProfile()` o `updateDeliveryProfile()`

---

## 📋 PASO 1: Insertar Datos de Prueba en Supabase

### Opción A: Desde Supabase Dashboard
1. Ve a tu proyecto en Supabase: https://supabase.com/dashboard/project/sfaxxlcpaggbdzejukaz
2. Click en **SQL Editor** en el menú lateral
3. Abre el archivo `DATOS_PRUEBA_SUPABASE.sql` que acabo de crear
4. Copia y pega el contenido en el editor SQL
5. Click en **RUN** o presiona `Ctrl + Enter`

### Opción B: Desde VS Code (si tienes psql instalado)
```bash
psql postgresql://postgres:[TU_PASSWORD]@db.sfaxxlcpaggbdzejukaz.supabase.co:5432/postgres < DATOS_PRUEBA_SUPABASE.sql
```

---

## 🔐 CREDENCIALES DE PRUEBA

### 👤 Clientes (para el módulo Cliente)
```
Usuario 1:
- Teléfono: 71234567
- Contraseña: demo123
- Nombre: Juan Pérez

Usuario 2:
- Teléfono: 72345678
- Contraseña: maria123
- Nombre: María García

Usuario 3:
- Teléfono: 73456789
- Contraseña: test123
- Nombre: Test User
```

### 🚗 Delivery (para el módulo Repartidor)
```
Repartidor 1:
- Teléfono: 76123456
- Nombre: Carlos Delivery

Repartidor 2:
- Teléfono: 77234567
- Nombre: Ana Repartidora

Repartidor 3:
- Teléfono: 78345678
- Nombre: Test Delivery
```

---

## 🧪 PASO 2: Probar el Login

### Iniciar la aplicación
```bash
# En el terminal de VS Code
cd /home/pan/Proyectos/ProyectoCafeteria
npx expo start
```

### Escenarios de Prueba

#### ✅ Test 1: Login Cliente Exitoso
1. Abre la app en tu dispositivo/emulador
2. Selecciona el módulo **Cliente**
3. En la pantalla de login:
   - **Teléfono**: `71234567`
   - **Contraseña**: `demo123`
4. Presiona **Iniciar Sesión**

**Resultado Esperado:**
- ✅ Login exitoso
- ✅ Redirige a HomeScreen
- ✅ Muestra nombre: "Juan Pérez"
- ✅ Usuario guardado en AsyncStorage

#### ✅ Test 2: Login Delivery Exitoso
1. Vuelve a la pantalla de selección de módulo
2. Selecciona el módulo **Delivery**
3. En la pantalla de login:
   - **Teléfono**: `76123456`
4. Presiona **Iniciar Sesión**

**Resultado Esperado:**
- ✅ Login exitoso
- ✅ Redirige a DeliveryHomeScreen
- ✅ Muestra nombre: "Carlos Delivery"

#### ❌ Test 3: Login con Credenciales Incorrectas
1. Intenta login con:
   - **Teléfono**: `71234567`
   - **Contraseña**: `wrongpass`
2. Presiona **Iniciar Sesión**

**Resultado Esperado:**
- ❌ Error mostrado
- ❌ No redirige
- ❌ Mensaje: "Contraseña incorrecta"

#### ❌ Test 4: Login con Usuario Inexistente
1. Intenta login con:
   - **Teléfono**: `79999999`
   - **Contraseña**: `anything`
2. Presiona **Iniciar Sesión**

**Resultado Esperado:**
- ❌ Error mostrado
- ❌ Mensaje: "Cliente no encontrado"

---

## 🔍 VERIFICACIONES EN SUPABASE

### Verificar que los datos se insertaron correctamente

1. Ve a Supabase Dashboard → **Table Editor**
2. Verifica cada tabla:

#### Tabla: `clientes`
```sql
SELECT id, nombre, telefono, estado FROM clientes;
```
Deberías ver 3 clientes: Juan Pérez, María García, Test User

#### Tabla: `delivery`
```sql
SELECT id, nombre, telefono, estado FROM delivery;
```
Deberías ver 3 repartidores

#### Tabla: `productos`
```sql
SELECT COUNT(*) FROM productos;
```
Deberías ver 13 productos

#### Tabla: `categorias`
```sql
SELECT * FROM categorias;
```
Deberías ver 5 categorías

---

## 🐛 DEPURACIÓN - Si Algo Falla

### 1. Revisar Consola de Metro
```bash
# La consola mostrará errores específicos
# Busca mensajes como:
# "Error en login: ..."
# "Cliente no encontrado"
# "Error de conexión"
```

### 2. Verificar Conexión a Supabase
```javascript
// Prueba rápida en un archivo temporal
import { supabase } from './config/supabase';

// Test de conexión
const testConnection = async () => {
  const { data, error } = await supabase
    .from('clientes')
    .select('*')
    .limit(1);
  
  console.log('Conexión:', data ? 'OK' : 'FALLA');
  console.log('Error:', error);
};

testConnection();
```

### 3. Revisar Políticas RLS en Supabase
Si ves errores de permisos:
1. Ve a Supabase Dashboard → **Authentication** → **Policies**
2. Desactiva temporalmente RLS para pruebas:
```sql
ALTER TABLE clientes DISABLE ROW LEVEL SECURITY;
ALTER TABLE delivery DISABLE ROW LEVEL SECURITY;
```

### 4. Logs de Supabase
1. Ve a Supabase Dashboard → **Logs**
2. Filtra por tabla: `clientes` o `delivery`
3. Verifica las queries que se están ejecutando

---

## 📊 DATOS INSERTADOS

### Resumen
- ✅ 5 Categorías (Bebidas Calientes, Frías, Panadería, Postres, Desayunos)
- ✅ 13 Productos (Cappuccino, Americano, Latte, Croissant, etc.)
- ✅ 3 Clientes de prueba
- ✅ 3 Repartidores de prueba
- ✅ 6 Mesas disponibles
- ✅ 1 Promoción activa (15% descuento en bebidas)
- ✅ 1 Pedido de ejemplo
- ✅ 1 Reserva de ejemplo

---

## 🎯 PRÓXIMOS PASOS

Una vez que el login funcione correctamente:

### 1. ✅ Probar Registro de Usuarios
- Crear nuevo cliente desde RegisterScreen
- Verificar que se guarde en Supabase

### 2. 🔄 Actualizar CartContext
- Conectar carrito con `pedidosService.crearPedidoWeb()`
- Probar checkout completo

### 3. 📦 Actualizar OrderContext
- Mostrar pedidos reales con `pedidosService.getPedidosByCliente()`
- Probar seguimiento de pedidos

### 4. 📅 Actualizar ReservationContext
- Conectar con `reservasService`
- Probar reservas de mesas

### 5. 🍕 Actualizar MenuScreen
- Cargar productos reales con `productosService.getAllProductos()`
- Mostrar categorías dinámicas

### 6. 🏠 Actualizar DeliveryHomeScreen
- Cargar pedidos disponibles con `deliveryService.getAvailableOrders()`
- Probar aceptar/completar entregas

---

## ✅ CHECKLIST DE VALIDACIÓN

Marca cada item cuando lo pruebes:

- [ ] Datos insertados correctamente en Supabase
- [ ] Login cliente con credenciales correctas funciona
- [ ] Login delivery con credenciales correctas funciona
- [ ] Login con credenciales incorrectas muestra error apropiado
- [ ] Logout limpia sesión correctamente
- [ ] Usuario persiste después de cerrar/abrir app
- [ ] Actualizar perfil funciona (updateUser)
- [ ] No hay errores en consola de Metro
- [ ] No hay errores en logs de Supabase

---

## 📞 SOPORTE

Si encuentras algún error:

1. **Copia el error exacto** de la consola
2. **Toma screenshot** de la pantalla donde falla
3. **Verifica los logs** en Supabase Dashboard
4. **Revisa** que los datos de prueba se insertaron correctamente

---

## 🎉 ¡Listo para Probar!

Todo está configurado para que pruebes el login. El flujo completo es:

```
1. Insertar datos → DATOS_PRUEBA_SUPABASE.sql
2. Iniciar app → npx expo start
3. Probar login → Teléfono: 71234567, Password: demo123
4. Verificar → Usuario logueado en HomeScreen
```

¡Avísame cómo te va con las pruebas! 🚀
