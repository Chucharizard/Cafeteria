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

// Delivery Screens
import DeliveryHomeScreen from '../screens/DeliveryHomeScreen';
import { DeliveryOrdersScreen, DeliveryProfileScreen } from '../screens/DeliveryOrdersScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: 'transparent' },
      cardOverlayEnabled: true,
      cardStyleInterpolator: ({ current: { progress } }) => ({
        cardStyle: {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
          }),
        },
        overlayStyle: {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 0.5],
          }),
        },
      }),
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
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Menu') {
            iconName = focused ? 'restaurant' : 'restaurant-outline';
          } else if (route.name === 'Reservations') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Cart') {
            iconName = focused ? 'bag' : 'bag-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.primary + '20',
          borderTopWidth: 1,
          height: Sizes.tabHeight,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: Sizes.caption,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ tabBarLabel: 'Inicio' }}
      />
      <Tab.Screen 
        name="Menu" 
        component={MenuScreen}
        options={{ tabBarLabel: 'Menú' }}
      />
      <Tab.Screen 
        name="Reservations" 
        component={ReservationsScreen}
        options={{ tabBarLabel: 'Reservas' }}
      />
      <Tab.Screen 
        name="Cart" 
        component={CartScreen}
        options={{ 
          tabBarLabel: 'Carrito',
          tabBarBadge: cartCount > 0 ? cartCount : null,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
};

const DeliveryTabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        if (route.name === 'DeliveryHome') {
          iconName = focused ? 'bicycle' : 'bicycle-outline';
        } else if (route.name === 'DeliveryOrders') {
          iconName = focused ? 'list' : 'list-outline';
        } else if (route.name === 'DeliveryProfile') {
          iconName = focused ? 'person' : 'person-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textSecondary,
      tabBarStyle: {
        backgroundColor: Colors.surface,
        borderTopColor: Colors.primary + '20',
        borderTopWidth: 1,
        height: Sizes.tabHeight,
        paddingBottom: 8,
        paddingTop: 8,
      },
      tabBarLabelStyle: {
        fontSize: Sizes.caption,
        fontWeight: '500',
      },
    })}
  >
    <Tab.Screen 
      name="DeliveryHome" 
      component={DeliveryHomeScreen}
      options={{ tabBarLabel: 'Pedidos' }}
    />
    <Tab.Screen 
      name="DeliveryOrders" 
      component={DeliveryOrdersScreen}
      options={{ tabBarLabel: 'Historial' }}
    />
    <Tab.Screen 
      name="DeliveryProfile" 
      component={DeliveryProfileScreen}
      options={{ tabBarLabel: 'Perfil' }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user, userType, loading } = useAuth();

  if (loading) {
    // You could return a loading screen here
    return null;
  }

  if (!user) {
    return (
      <NavigationContainer>
        <AuthStack />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      {userType === 'delivery' ? <DeliveryTabNavigator /> : <UserTabNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;
