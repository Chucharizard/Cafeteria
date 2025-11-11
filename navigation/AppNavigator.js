import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Sizes } from '../constants/Theme';
import { useAuth } from '../services/AuthContext';
import { useCart } from '../services/CartContext';

// Auth Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// User Screens
import HomeScreen from '../screens/HomeScreen';
import MenuScreen from '../screens/MenuScreen';
import ReservationsScreen from '../screens/ReservationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CartScreen from '../screens/CartScreen';
import OrdersScreen from '../screens/OrdersScreen';

// Delivery Screens
import DeliveryHomeScreen from '../screens/DeliveryHomeScreen';
import { DeliveryOrdersScreen, DeliveryProfileScreen } from '../screens/DeliveryOrdersScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator
    initialRouteName="Login"
    screenOptions={{
      headerShown: false,
      animationEnabled: true,
      cardStyle: { backgroundColor: Colors.background },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const UserTabNavigator = () => {
  const { getCartItemsCount } = useCart();
  const cartCount = getCartItemsCount();
  
  return (
    <Tab.Navigator
      initialRouteName="Home"
      backBehavior="history"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Menu':
              iconName = focused ? 'restaurant' : 'restaurant-outline';
              break;
            case 'Reservations':
              iconName = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'Cart':
              iconName = focused ? 'bag' : 'bag-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.primary + '20',
          borderTopWidth: 1,
          height: Sizes.tabHeight || 60,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: Sizes.caption || 12,
          fontWeight: '500',
        },
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ 
          tabBarLabel: 'Inicio',
          unmountOnBlur: false,
        }}
      />
      <Tab.Screen 
        name="Menu" 
        component={MenuScreen}
        options={{ 
          tabBarLabel: 'Menú',
          unmountOnBlur: false,
        }}
      />
      <Tab.Screen 
        name="Reservations" 
        component={ReservationsScreen}
        options={{ 
          tabBarLabel: 'Reservas',
          unmountOnBlur: false,
        }}
      />
      <Tab.Screen 
        name="Cart" 
        component={CartScreen}
        options={{ 
          tabBarLabel: 'Carrito',
          tabBarBadge: cartCount > 0 ? cartCount : null,
          tabBarBadgeStyle: {
            backgroundColor: Colors.error,
            color: Colors.surface,
            fontSize: 10,
            fontWeight: 'bold',
          },
          unmountOnBlur: false,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ 
          tabBarLabel: 'Perfil',
          unmountOnBlur: false,
        }}
      />
    </Tab.Navigator>
  );
};

// Stack Navigator for User Flow (includes OrdersScreen)
const UserStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animationEnabled: true,
      cardStyle: { backgroundColor: Colors.background },
    }}
  >
    <Stack.Screen name="UserTabs" component={UserTabNavigator} />
    <Stack.Screen name="Orders" component={OrdersScreen} />
  </Stack.Navigator>
);

const DeliveryTabNavigator = () => (
  <Tab.Navigator
    initialRouteName="DeliveryHome"
    backBehavior="history"
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        switch (route.name) {
          case 'DeliveryHome':
            iconName = focused ? 'bicycle' : 'bicycle-outline';
            break;
          case 'DeliveryOrders':
            iconName = focused ? 'list' : 'list-outline';
            break;
          case 'DeliveryProfile':
            iconName = focused ? 'person' : 'person-outline';
            break;
          default:
            iconName = 'ellipse';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textSecondary,
      tabBarStyle: {
        backgroundColor: Colors.surface,
        borderTopColor: Colors.primary + '20',
        borderTopWidth: 1,
        height: Sizes.tabHeight || 60,
        paddingBottom: 8,
        paddingTop: 8,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      tabBarLabelStyle: {
        fontSize: Sizes.caption || 12,
        fontWeight: '500',
      },
      tabBarHideOnKeyboard: true,
    })}
  >
    <Tab.Screen 
      name="DeliveryHome" 
      component={DeliveryHomeScreen}
      options={{ 
        tabBarLabel: 'Pedidos',
        unmountOnBlur: false,
      }}
    />
    <Tab.Screen 
      name="DeliveryOrders" 
      component={DeliveryOrdersScreen}
      options={{ 
        tabBarLabel: 'Historial',
        unmountOnBlur: false,
      }}
    />
    <Tab.Screen 
      name="DeliveryProfile" 
      component={DeliveryProfileScreen}
      options={{ 
        tabBarLabel: 'Perfil',
        unmountOnBlur: false,
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user, userType, loading } = useAuth();

  // Mostrar pantalla de carga mientras se verifica el estado de autenticación
  if (loading) {
    return null;
  }

  // Si no hay usuario, mostrar pantallas de autenticación
  if (!user) {
    return <AuthStack />;
  }

  // Navegar según el tipo de usuario
  return userType === 'delivery' ? <DeliveryTabNavigator /> : <UserStackNavigator />;
};

const Navigation = () => {
  return (
    <NavigationContainer
      onStateChange={(state) => {
        // Opcional: Log para debugging
        console.log('Navigation state changed:', state);
      }}
      onReady={() => {
        console.log('Navigation container ready');
      }}
      fallback={null}
    >
      <AppNavigator />
    </NavigationContainer>
  );
};

export default Navigation;
