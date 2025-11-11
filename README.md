# ☕ Cafetería Premium App

Una aplicación móvil moderna desarrollada en React Native con Expo que ofrece una experiencia completa de cafetería con sistema dual para clientes y repartidores.

## 📱 Características Principales

### 🛍️ Para Clientes:
- **Sistema de Autenticación Seguro**: Login y registro con validación completa
- **Menú Interactivo**: Explorar productos con imágenes HD, descripciones detalladas y ratings
- **Carrito de Compras Inteligente**: Agregar productos, personalizar pedidos y gestionar cantidades
- **Sistema de Reservas**: Reservar mesas con selección de horarios disponibles en tiempo real
- **Múltiples Métodos de Pago**: Pago online (tarjeta) o pago en local (efectivo)
- **Ofertas Especiales**: Sistema dinámico de ofertas y descuentos por fecha
- **Sistema de Ratings**: Calificar productos y compartir experiencias
- **Perfil Completo**: Gestión de información personal, historial de pedidos y actividad
- **Compartir con Amigos**: Invitar amigos a usar la aplicación
- **Seguimiento de Pedidos**: Estado en tiempo real de tus pedidos

### 🚴 Para Repartidores:
- **Dashboard de Entregas**: Vista centralizada de pedidos disponibles
- **Sistema de Aceptación**: Aceptar o rechazar pedidos según disponibilidad
- **Navegación Integrada**: Direcciones automáticas para optimizar rutas
- **Gestión de Estado**: Actualizar estado de entrega en tiempo real
- **Estadísticas de Ganancias**: Tracking de ingresos diarios y totales
- **Historial de Entregas**: Registro completo de entregas completadas
- **Sistema de Calificaciones**: Recibir feedback de clientes
- **Perfil Profesional**: Gestión de información de repartidor

## 🏗️ Tecnologías Utilizadas

### Frontend
- **React Native 0.81.4**: Framework principal para desarrollo móvil
- **Expo 54.0.13**: Plataforma de desarrollo y herramientas
- **React Navigation 7.x**: Navegación entre pantallas
- **Expo Linear Gradient**: Gradientes y efectos visuales
- **Expo Vector Icons**: Iconografía completa
- **AsyncStorage**: Persistencia de datos local
- **React Context API**: Gestión de estado global
- **Expo Notifications**: Sistema de notificaciones push
- **React Native Ratings**: Sistema de calificaciones
- **Expo Location**: Servicios de geolocalización

### Backend y Base de Datos
- **Supabase**: Backend as a Service (BaaS)
- **PostgreSQL**: Base de datos relacional en Supabase
- **@supabase/supabase-js**: Cliente JavaScript para Supabase
- **Row Level Security (RLS)**: Seguridad a nivel de fila

## 📁 Arquitectura del Proyecto

```
Cafeteria_Completo_1/
├── 📱 App.js                    # Componente principal y providers
├── 📄 package.json              # Dependencias y scripts
├── ⚙️ app.json                  # Configuración de Expo
├── 🖼️ assets/                   # Recursos estáticos
│   ├── icon.png
│   ├── splash-icon.png
│   ├── adaptive-icon.png
│   └── favicon.png
├── 🧩 components/               # Componentes reutilizables
│   ├── CustomButton.js         # Botón personalizado con gradientes
│   ├── CustomInput.js          # Input con validación y iconos
│   ├── ProductCard.js          # Tarjeta de producto con animaciones
│   └── TableCard.js            # Tarjeta de mesa para reservas
├── 📱 screens/                  # Pantallas de la aplicación
│   ├── 🔐 Auth/
│   │   ├── LoginScreen.js       # Pantalla de inicio de sesión
│   │   └── RegisterScreen.js    # Pantalla de registro
│   ├── 👤 User/
│   │   ├── HomeScreen.js        # Pantalla principal del cliente
│   │   ├── MenuScreen.js        # Catálogo de productos
│   │   ├── CartScreen.js        # Carrito de compras y checkout
│   │   ├── ReservationsScreen.js# Sistema de reservas de mesa
│   │   └── ProfileScreen.js     # Perfil de usuario
│   └── 🚴 Delivery/
│       ├── DeliveryHomeScreen.js    # Dashboard de repartidor
│       └── DeliveryOrdersScreen.js  # Historial y perfil de repartidor
├── 🧭 navigation/               # Configuración de navegación
│   ├── AppNavigator.js          # Navegador principal
│   └── AppNavigator_clean.js    # Versión alternativa
├── 🔧 services/                 # Lógica de negocio y contextos
│   ├── AuthContext.js           # Autenticación y gestión de usuarios
│   ├── CartContext.js           # Gestión del carrito de compras
│   ├── OrderContext.js          # Gestión de pedidos
│   ├── ReservationContext.js    # Gestión de reservas
│   └── api/                     # Servicios de API para Supabase
│       ├── clienteService.js    # Operaciones de clientes
│       ├── deliveryService.js   # Operaciones de repartidores
│       ├── productosService.js  # Productos y categorías
│       ├── pedidosService.js    # Gestión de pedidos
│       └── reservasService.js   # Gestión de reservas
├── ⚙️ config/                   # Configuraciones
│   └── supabase.js              # Configuración de Supabase
└── 📊 constants/                # Configuraciones y datos
    ├── Theme.js                 # Colores, tamaños y fuentes
    └── MockData.js              # Datos de demostración
```

## � Instalación y Configuración

### Prerrequisitos
- Node.js (v16 o superior)
- npm o yarn
- Expo CLI
- Android Studio / Xcode (para emuladores)
- Expo Go app (para testing en dispositivo físico)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone [URL_DEL_REPOSITORIO]
   cd Cafeteria_Completo_1
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   # o
   yarn install
   ```

3. **Configurar Expo**
   ```bash
   npx expo install
   ```

4. **Iniciar el servidor de desarrollo**
   ```bash
   npm start
   # o
   npx expo start
   ```

5. **Ejecutar en dispositivo/emulador**
   - **Android**: `npm run android` o escanear QR con Expo Go
   - **iOS**: `npm run ios` o escanear QR con Expo Go
   - **Web**: `npm run web`

## 📱 Uso de la Aplicación

### 🔑 Credenciales de Demo
La aplicación incluye un sistema de autenticación simulado para demostración:

**Cliente Demo:**
- Email: `cliente@demo.com`
- Password: `123456`

**Repartidor Demo:**
- Email: `delivery@demo.com`
- Password: `123456`

### 🛍️ Flujo de Usuario Cliente

1. **Registro/Login**: Crear cuenta o iniciar sesión
2. **Explorar Menú**: Navegar por categorías de productos
3. **Gestionar Carrito**: Agregar productos y personalizar pedidos
4. **Realizar Pedido**: Elegir entre entrega a domicilio o recogida
5. **Métodos de Pago**: Seleccionar pago online o en local
6. **Reservar Mesa**: Seleccionar mesa y horario disponible
7. **Seguimiento**: Monitorear estado del pedido
8. **Perfil**: Gestionar información personal y historial

### 🚴 Flujo de Usuario Repartidor

1. **Login**: Acceso con credenciales de repartidor
2. **Dashboard**: Ver pedidos disponibles y estadísticas
3. **Aceptar Pedidos**: Seleccionar entregas según disponibilidad
4. **Navegación**: Usar GPS para optimizar rutas
5. **Gestión de Estado**: Actualizar progreso de entrega
6. **Completar Entrega**: Confirmar entrega y recibir feedback
7. **Estadísticas**: Revisar ganancias y historial

## 🎨 Diseño y UX

### Paleta de Colores
- **Primario**: Azul profundo (#1E3A8A)
- **Secundario**: Azul brillante (#3B82F6)
- **Acento**: Azul claro (#60A5FA)
- **Fondo**: Gris claro (#E2E8F0)
- **Superficie**: Blanco (#FFFFFF)
- **Texto**: Gris oscuro (#1E293B)

### Características de Diseño
- **Gradientes**: Efectos visuales modernos con Expo Linear Gradient
- **Animaciones**: Transiciones suaves entre pantallas
- **Iconografía**: Iconos consistentes de Expo Vector Icons
- **Tipografía**: Jerarquía clara y legible
- **Responsive**: Adaptable a diferentes tamaños de pantalla
- **Accesibilidad**: Contraste adecuado y navegación intuitiva

## 🔧 Funcionalidades Técnicas

### Gestión de Estado
- **Context API**: Manejo centralizado del estado de la aplicación
- **AsyncStorage**: Persistencia de datos local
- **Real-time Updates**: Actualizaciones en tiempo real del estado

### Contextos Implementados
- **AuthContext**: Autenticación y gestión de usuarios
- **CartContext**: Carrito de compras y cálculos
- **OrderContext**: Gestión de pedidos y estados
- **ReservationContext**: Sistema de reservas de mesa

### Navegación
- **Stack Navigation**: Para flujos lineales
- **Tab Navigation**: Para navegación principal
- **Conditional Routing**: Navegación basada en tipo de usuario

### Características de Rendimiento
- **Lazy Loading**: Carga optimizada de componentes
- **Memoization**: Optimización de re-renders
- **Image Caching**: Cache inteligente de imágenes
- **State Persistence**: Persistencia automática del estado

## 📊 Datos y API

### 🔗 Integración con Supabase

La aplicación está **completamente integrada** con Supabase como backend:

**Servicios Implementados:**
- ✅ **clienteService.js**: Login, registro, perfil, historial de cliente
- ✅ **deliveryService.js**: Gestión de repartidores y entregas
- ✅ **productosService.js**: Catálogo, categorías y promociones
- ✅ **pedidosService.js**: Crear pedidos, seguimiento, cancelación
- ✅ **reservasService.js**: Reservas de mesas y disponibilidad

**Base de Datos PostgreSQL en Supabase:**
- 📋 15+ tablas relacionales
- 🔐 Row Level Security (RLS)
- 🚀 Consultas optimizadas con índices
- 📊 Relaciones entre tablas definidas

📚 **Ver documentación completa**: `SUPABASE_INTEGRATION.md`

### Mock Data
La aplicación también incluye datos simulados para demostración sin conexión:
- **Productos**: Catálogo completo con precios y ofertas
- **Usuarios**: Perfiles de demo para testing
- **Pedidos**: Historial de pedidos simulados
- **Reservas**: Sistema de reservas con horarios

### Estructura de Datos

**Producto:**
```javascript
{
  id: number,
  name: string,
  description: string,
  price: number,
  image: string,
  category: string,
  rating: number,
  reviews: number,
  isOffer: boolean,
  offerPrice: number,
  ingredients: string[]
}
```

**Pedido:**
```javascript
{
  id: string,
  userId: string,
  type: 'delivery' | 'pickup',
  items: array,
  subtotal: number,
  deliveryFee: number,
  tax: number,
  total: number,
  status: string,
  customerName: string,
  deliveryAddress: string,
  createdAt: string
}
```

## 🔮 Futuras Mejoras

### Funcionalidades Planeadas
- [x] **Integración con Supabase**: ✅ Completado - Backend real implementado
- [ ] **Actualizar Contexts**: Migrar de mock data a servicios de Supabase
- [ ] **Notificaciones Push**: Sistema completo de notificaciones
- [ ] **Geolocalización Avanzada**: Tracking GPS en tiempo real
- [ ] **Pagos Reales**: Integración con Stripe/PayPal
- [ ] **Chat en Vivo**: Comunicación cliente-repartidor
- [ ] **Programa de Lealtad**: Sistema de puntos y recompensas
- [ ] **Análiticas**: Dashboard de métricas y análisis
- [ ] **Multi-idioma**: Soporte para múltiples idiomas
- [ ] **Modo Oscuro**: Tema oscuro alternativo
- [ ] **Offline Mode**: Funcionalidad sin conexión

### Mejoras Técnicas
- [ ] **Testing**: Suite completa de pruebas automatizadas
- [ ] **CI/CD**: Pipeline de integración continua
- [ ] **Performance**: Optimizaciones adicionales
- [ ] **Security**: Mejoras de seguridad y encriptación
- [ ] **Accessibility**: Mejoras de accesibilidad
- [ ] **Error Handling**: Manejo robusto de errores

## 🤝 Contribución

### Cómo Contribuir
1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

### Estándares de Código
- Usar ESLint y Prettier para formateo
- Seguir convenciones de React Native
- Documentar componentes y funciones
- Escribir tests para nuevas funcionalidades

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👥 Equipo de Desarrollo

- **Desarrollador Principal**: [Tu Nombre]
- **UI/UX Design**: [Diseñador]
- **Backend**: [Desarrollador Backend]

## 📞 Contacto y Soporte

- **Email**: support@cafeteriapp.com
- **Website**: https://cafeteriapp.com
- **Issues**: [GitHub Issues](link-to-issues)
- **Documentación**: [Docs](link-to-docs)

---

⭐ **¡No olvides dar una estrella al proyecto si te ha sido útil!** ⭐

---

*Desarrollado con ❤️ usando React Native y Expo*
