import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../services/AuthContext';
import CustomButton from '../components/CustomButton';
import { Colors, Sizes } from '../constants/Theme';

const DeliveryHomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [earnings, setEarnings] = useState({ today: 45.50, total: 856.30 });
  const [acceptedDeliveries, setAcceptedDeliveries] = useState([]); // Lista de entregas aceptadas
  const [showMultiSelectModal, setShowMultiSelectModal] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState([]); // Para selección múltiple
  const [showDeliveryDetailsModal, setShowDeliveryDetailsModal] = useState(false);
  const [selectedDeliveryDetails, setSelectedDeliveryDetails] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [selectedDeliveryLocation, setSelectedDeliveryLocation] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [routeType, setRouteType] = useState('road'); // 'road' o 'direct'
  
  const [availableOrders, setAvailableOrders] = useState([
    {
      id: 0,
      customerName: 'Ubicación Especial 📍',
      address: 'Coordenadas: -19.047233, -65.258388',
      distance: '??? km',
      items: 2,
      total: 25.50,
      estimatedTime: '??? min',
      priority: 'urgent',
      pickup: 'Cafetería Central',
      orderDetails: ['Café Especial x1', 'Pastel del Día x1'],
      coordinates: { lat: -19.047233201133366, lng: -65.25838804336756 }, // Ubicación específica
      zone: 'Especial'
    },
    {
      id: 1,
      customerName: 'Ana García',
      address: 'Av. 16 de Julio, La Paz, Bolivia',
      distance: '2.3 km',
      items: 3,
      total: 15.75,
      estimatedTime: '25 min',
      priority: 'normal',
      pickup: 'Cafetería Central',
      orderDetails: ['Cappuccino x2', 'Croissant x1'],
      coordinates: { lat: -16.5000, lng: -68.1500 }, // La Paz, Bolivia
      zone: 'Centro'
    },
    {
      id: 2,
      customerName: 'Carlos López',
      address: 'Ubicación Cercana #1 - Zona Norte',
      distance: '0.8 km',
      items: 2,
      total: 12.50,
      estimatedTime: '12 min',
      priority: 'urgent',
      pickup: 'Cafetería Central',
      orderDetails: ['Americano x1', 'Muffin x1'],
      coordinates: { lat: -19.052362980767942, lng: -65.26737153255907 }, // Ubicación cercana #1
      zone: 'Norte'
    },
    {
      id: 3,
      customerName: 'María Rodríguez',
      address: 'Ubicación Cercana #2 - Zona Sur',
      distance: '1.2 km',
      items: 5,
      total: 28.90,
      estimatedTime: '18 min',
      priority: 'normal',
      pickup: 'Cafetería Central',
      orderDetails: ['Latte x2', 'Sandwich x2', 'Cookie x1'],
      coordinates: { lat: -19.03627265302542, lng: -65.24270935453428 }, // Ubicación cercana #2
      zone: 'Sur'
    },
    {
      id: 4,
      customerName: 'Luis Martín',
      address: 'Ubicación Cercana #3 - Zona Centro',
      distance: '0.5 km',
      items: 3,
      total: 18.25,
      estimatedTime: '10 min',
      priority: 'normal',
      pickup: 'Cafetería Central',
      orderDetails: ['Cappuccino x1', 'Sandwich x1', 'Postre x1'],
      coordinates: { lat: -19.037269885386554, lng: -65.26621446465191 }, // Ubicación cercana #3
      zone: 'Centro'
    },
    {
      id: 5,
      customerName: 'Sofia Torres',
      address: 'El Alto, La Paz, Bolivia',
      distance: '1.9 km',
      items: 2,
      total: 14.75,
      estimatedTime: '22 min',
      priority: 'normal',
      pickup: 'Cafetería Central',
      orderDetails: ['Latte x1', 'Croissant x1'],
      coordinates: { lat: -16.5045, lng: -68.1804 }, // El Alto, La Paz
      zone: 'Alto'
    },
  ]);

  // Cambiar currentDelivery por acceptedDeliveries para manejar múltiples entregas

  const [currentDelivery, setCurrentDelivery] = useState(null); // Inicialmente sin entregas

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);
  const handleAcceptOrder = (order) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const confirmAcceptOrder = () => {
    Alert.alert(
      'Pedido Aceptado',
      `Has aceptado el pedido de ${selectedOrder.customerName}. Dirígete a ${selectedOrder.pickup} para recogerlo.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setAvailableOrders(prev => prev.filter(order => order.id !== selectedOrder.id));
            
            // Si ya hay una entrega actual, agregar a acceptedDeliveries
            if (currentDelivery) {
              setAcceptedDeliveries(prev => [...prev, {
                ...selectedOrder,
                status: 'accepted',
                acceptedAt: new Date().toLocaleTimeString()
              }]);
            } else {
              // Si no hay entrega actual, establecer como entrega actual
              setCurrentDelivery({
                ...selectedOrder,
                status: 'accepted',
                acceptedAt: new Date().toLocaleTimeString()
              });
            }
            
            setShowOrderModal(false);
            setSelectedOrder(null);
          }
        }
      ]
    );
  };

  const handleMultiSelect = () => {
    setShowMultiSelectModal(true);
  };

  const toggleOrderSelection = (orderId) => {
    setSelectedOrders(prev => {
      if (prev.includes(orderId)) {
        return prev.filter(id => id !== orderId);
      } else {
        return [...prev, orderId];
      }
    });
  };

  const confirmMultipleOrders = () => {
    const selectedOrdersData = availableOrders.filter(order => 
      selectedOrders.includes(order.id)
    );
    
    const totalAmount = selectedOrdersData.reduce((sum, order) => {
      return sum + (order.total || 0);
    }, 0);
    
    Alert.alert(
      'Múltiples Pedidos Aceptados',
      `Has aceptado ${selectedOrdersData.length} pedidos. Total estimado: Bs ${totalAmount.toFixed(2)}`,
      [
        {
          text: 'OK',
          onPress: () => {
            setAvailableOrders(prev => 
              prev.filter(order => !selectedOrders.includes(order.id))
            );
            
            const ordersWithStatus = selectedOrdersData.map(order => ({
              ...order,
              status: 'accepted',
              acceptedAt: new Date().toLocaleTimeString()
            }));
            
            // Si no hay entrega actual, tomar la primera como entrega actual
            if (!currentDelivery && ordersWithStatus.length > 0) {
              setCurrentDelivery(ordersWithStatus[0]);
              // Las demás van a acceptedDeliveries
              if (ordersWithStatus.length > 1) {
                setAcceptedDeliveries(prev => [...prev, ...ordersWithStatus.slice(1)]);
              }
            } else {
              // Si ya hay entrega actual, todas van a acceptedDeliveries
              setAcceptedDeliveries(prev => [...prev, ...ordersWithStatus]);
            }
            
            setShowMultiSelectModal(false);
            setSelectedOrders([]);
          }
        }
      ]
    );
  };

  const getOrdersByZone = () => {
    const zones = {};
    availableOrders.forEach(order => {
      if (!zones[order.zone]) {
        zones[order.zone] = [];
      }
      zones[order.zone].push(order);
    });
    return zones;
  };

  const handleShowDeliveryDetails = (delivery) => {
    setSelectedDeliveryDetails(delivery);
    setShowDeliveryDetailsModal(true);
  };

  const handleNavigateToDelivery = (delivery) => {
    setSelectedDeliveryLocation(delivery);
    setShowMapModal(true);
    getCurrentLocation();
  };

  const getCurrentLocation = async () => {
    if (isGettingLocation) return;
    
    setIsGettingLocation(true);
    
    try {
      // Solicitar permisos de ubicación
      let { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status);
      
      if (status !== 'granted') {
        Alert.alert(
          'Permisos de Ubicación',
          'Para mostrar tu ubicación real en el mapa, necesitamos acceso a tu ubicación. Sin permisos se usará una ubicación simulada en Bolivia.',
          [
            {
              text: 'Usar ubicación simulada',
              onPress: () => {
                // Usar ubicación simulada en La Paz, Bolivia
                setCurrentLocation({
                  coords: {
                    latitude: -16.5000 + (Math.random() - 0.5) * 0.01,
                    longitude: -68.1500 + (Math.random() - 0.5) * 0.01,
                    accuracy: 10
                  },
                  timestamp: Date.now()
                });
              }
            }
          ]
        );
        setIsGettingLocation(false);
        return;
      }

      // Obtener ubicación actual con timeout
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 15000, // 15 segundos de timeout
      });
      
      // Verificar si estamos en Bolivia (coordenadas aproximadas)
      const isInBolivia = 
        location.coords.latitude >= -22.9 && location.coords.latitude <= -9.7 &&
        location.coords.longitude >= -69.6 && location.coords.longitude <= -57.5;
      
      if (isInBolivia) {
        setCurrentLocation(location);
        console.log('✅ Ubicación real en Bolivia obtenida:', {
          lat: location.coords.latitude.toFixed(4),
          lng: location.coords.longitude.toFixed(4),
          accuracy: `${location.coords.accuracy}m`
        });
      } else {
        console.log('⚠️ Ubicación fuera de Bolivia detectada, usando coordenadas simuladas');
        Alert.alert(
          'Ubicación Detectada',
          'Tu ubicación actual está fuera de Bolivia. Se usará una ubicación simulada en La Paz para la demostración.',
          [{ text: 'Entendido' }]
        );
        
        // Simular ubicación en Bolivia
        setCurrentLocation({
          coords: {
            latitude: -16.5000 + (Math.random() - 0.5) * 0.01,
            longitude: -68.1500 + (Math.random() - 0.5) * 0.01,
            accuracy: 10
          },
          timestamp: Date.now()
        });
      }
      
    } catch (error) {
      console.log('❌ Error obteniendo ubicación:', error.message);
      
      // Fallback a ubicación simulada en Bolivia
      setCurrentLocation({
        coords: {
          latitude: -16.5000 + (Math.random() - 0.5) * 0.01,
          longitude: -68.1500 + (Math.random() - 0.5) * 0.01,
          accuracy: 10
        },
        timestamp: Date.now()
      });
      
      Alert.alert(
        'Error de Ubicación',
        'No se pudo obtener tu ubicación actual. Se usará una ubicación simulada en La Paz, Bolivia.',
        [{ text: 'Entendido' }]
      );
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleCompleteDelivery = () => {
    Alert.alert(
      'Completar Entrega',
      '¿Confirmas que has entregado el pedido?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            const earning = 2.50; // Base earning per delivery
            setEarnings(prev => ({
              today: prev.today + earning,
              total: prev.total + earning
            }));
            
            // Si hay entregas en la cola, mover la primera a currentDelivery
            if (acceptedDeliveries.length > 0) {
              setCurrentDelivery(acceptedDeliveries[0]);
              setAcceptedDeliveries(prev => prev.slice(1)); // Remover la primera
            } else {
              setCurrentDelivery(null);
            }
            
            Alert.alert('¡Entrega Completada!', `Has ganado Bs ${earning.toFixed(2)} por esta entrega.`);
          }
        }
      ]
    );
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    Alert.alert(
      isOnline ? 'Desconectado' : 'Conectado',
      isOnline ? 'No recibirás nuevos pedidos' : 'Ahora puedes recibir pedidos'
    );
  };

  const getPriorityColor = (priority) => {
    return priority === 'urgent' ? Colors.error : Colors.success;
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'picked_up': return 'Pedido recogido';
      case 'on_way': return 'En camino';
      case 'delivered': return 'Entregado';
      default: return 'Pendiente';
    }
  };

  // Obtener ubicación al cargar el componente
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const renderOrderItem = ({ item }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.customerInfo}>
          <Text style={styles.customerName}>{item.customerName}</Text>
          <View style={styles.orderMeta}>
            <Ionicons name="location" size={14} color={Colors.textSecondary} />
            <Text style={styles.distance}>{item.distance}</Text>
            <Ionicons name="time" size={14} color={Colors.textSecondary} style={styles.metaIcon} />
            <Text style={styles.estimatedTime}>{item.estimatedTime}</Text>
          </View>
        </View>
        
        <View style={[
          styles.priorityBadge,
          { backgroundColor: getPriorityColor(item.priority) + '20' }
        ]}>
          <Text style={[
            styles.priorityText,
            { color: getPriorityColor(item.priority) }
          ]}>
            {item.priority === 'urgent' ? 'URGENTE' : 'NORMAL'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.address}>{item.address}</Text>
      
      <View style={styles.orderDetails}>
        <View style={styles.orderInfo}>
          <Text style={styles.itemCount}>{item.items} productos</Text>
          <Text style={styles.orderTotal}>Bs {(item.total || 0).toFixed(2)}</Text>
        </View>
          <CustomButton
          title="Aceptar"
          onPress={() => handleAcceptOrder(item)}
          size="small"
          style={styles.acceptButton}
        />
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={Colors.backgroundGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>¡Hola,</Text>
              <Text style={styles.userName}>{user?.name || 'Repartidor'}!</Text>
            </View>
            <TouchableOpacity style={styles.statusButton}>
              <View style={styles.onlineIndicator} />
              <Text style={styles.statusText}>En línea</Text>
            </TouchableOpacity>
          </View>

          {/* Current Delivery */}
          {currentDelivery && (
            <TouchableOpacity 
              style={styles.currentDeliveryCard}
              onPress={() => handleShowDeliveryDetails(currentDelivery)}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={Colors.primaryGradient}
                style={styles.currentDeliveryGradient}
              >
                <View style={styles.currentDeliveryHeader}>
                  <Text style={styles.currentDeliveryTitle}>🚚 Entrega Actual</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusBadgeText}>{getStatusText(currentDelivery.status)}</Text>
                  </View>
                </View>
                
                <Text style={styles.currentCustomerName}>{currentDelivery.customerName}</Text>
                <Text style={styles.currentAddress}>{currentDelivery.address}</Text>
                
                <View style={styles.deliveryTapHint}>
                  <Text style={styles.tapHintText}>Toca para ver detalles del pedido</Text>
                </View>
                
                <View style={styles.currentDeliveryActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      // Acción de llamar
                    }}
                  >
                    <Ionicons name="call" size={20} color={Colors.surface} />
                    <Text style={styles.actionButtonText}>Llamar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      handleNavigateToDelivery(currentDelivery);
                    }}
                  >
                    <Ionicons name="navigate" size={20} color={Colors.surface} />
                    <Text style={styles.actionButtonText}>Navegar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      handleCompleteDelivery();
                    }}
                  >
                    <Ionicons name="checkmark" size={20} color={Colors.surface} />
                    <Text style={styles.actionButtonText}>Completar</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Additional Active Deliveries */}
          {acceptedDeliveries.length > 0 && (
            <View style={styles.additionalDeliveriesContainer}>
              {acceptedDeliveries.map((delivery, index) => (
                <TouchableOpacity
                  key={delivery.id}
                  style={styles.additionalDeliveryCard}
                  onPress={() => handleShowDeliveryDetails(delivery)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[Colors.primary + '90', Colors.primary + '70']}
                    style={styles.additionalDeliveryGradient}
                  >
                    <View style={styles.additionalDeliveryHeader}>
                      <Text style={styles.additionalDeliveryTitle}>
                        📦 Entrega #{index + 2} - Zona {delivery.zone}
                      </Text>
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>Pendiente</Text>
                      </View>
                    </View>
                    
                    <View style={styles.additionalDeliveryContent}>
                      <View style={styles.additionalDeliveryInfo}>
                        <Text style={styles.additionalCustomerName}>{delivery.customerName}</Text>
                        <Text style={styles.additionalAddress}>{delivery.address}</Text>
                        <View style={styles.additionalMeta}>
                          <Text style={styles.additionalDistance}>📍 {delivery.distance}</Text>
                          <Text style={styles.additionalPayment}>💰 Bs {(delivery.total || 0).toFixed(2)}</Text>
                        </View>
                      </View>
                      
                      <View style={styles.additionalActions}>
                        <TouchableOpacity 
                          style={styles.additionalActionButton}
                          onPress={(e) => {
                            e.stopPropagation();
                            // Acción de llamar
                          }}
                        >
                          <Ionicons name="call-outline" size={18} color={Colors.surface} />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.additionalActionButton}
                          onPress={(e) => {
                            e.stopPropagation();
                            handleNavigateToDelivery(delivery);
                          }}
                        >
                          <Ionicons name="navigate-outline" size={18} color={Colors.surface} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <View style={styles.deliveryTapHint}>
                      <Text style={styles.tapHintTextSmall}>Toca para ver detalles</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {(currentDelivery ? 1 : 0) + acceptedDeliveries.length}
              </Text>
              <Text style={styles.statLabel}>Entregas Activas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                Bs {((currentDelivery?.total || 0) + acceptedDeliveries.reduce((sum, order) => sum + (order.total || 0), 0)).toFixed(2)}
              </Text>
              <Text style={styles.statLabel}>Total Pendiente</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>4.9</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          {/* Available Orders */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pedidos Disponibles</Text>
              <View style={styles.headerActions}>
                <TouchableOpacity 
                  style={styles.multiSelectButton}
                  onPress={handleMultiSelect}
                >
                  <Ionicons name="checkmark-circle-outline" size={16} color={Colors.primary} />
                  <Text style={styles.multiSelectText}>Múltiples</Text>
                </TouchableOpacity>
                <TouchableOpacity>
                  <Text style={styles.sectionLink}>Actualizar</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <FlatList
              data={availableOrders}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.ordersList}
            />
          </View>        
        </ScrollView>

        {/* Order Confirmation Modal */}
        <Modal
          visible={showOrderModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowOrderModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <LinearGradient
                colors={Colors.primaryGradient}
                style={styles.modalHeader}
              >
                <Ionicons name="bicycle" size={40} color={Colors.surface} />
                <Text style={styles.modalTitle}>Confirmar Pedido</Text>
              </LinearGradient>
                {selectedOrder && (
                <View style={styles.modalBody}>
                  <ScrollView 
                    style={styles.modalScrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.modalScrollContent}
                  >
                    <Text style={styles.modalText}>
                      ¿Aceptas este pedido?
                    </Text>
                    
                    <View style={styles.orderSummary}>
                      <Text style={styles.summaryItem}>👤 {selectedOrder.customerName}</Text>
                      <Text style={styles.summaryItem}>📍 {selectedOrder.address}</Text>
                      <Text style={styles.summaryItem}>📦 {selectedOrder.items} productos</Text>
                      <Text style={styles.summaryItem}>💰 Bs {(selectedOrder?.total || 0).toFixed(2)}</Text>
                      <Text style={styles.summaryItem}>⏱️ {selectedOrder.estimatedTime}</Text>
                      <Text style={styles.summaryItem}>📍 Recoger en: {selectedOrder.pickup}</Text>
                      
                      <View style={styles.orderDetailsList}>
                        <Text style={styles.orderDetailsTitle}>Productos:</Text>
                        {selectedOrder.orderDetails?.map((item, index) => (
                          <Text key={index} style={styles.orderDetailItem}>• {item}</Text>
                        ))}
                      </View>
                    </View>
                  </ScrollView>
                  
                  <View style={styles.modalButtons}>
                    <CustomButton
                      title="Cancelar"
                      variant="outline"
                      onPress={() => setShowOrderModal(false)}
                      style={styles.modalButton}
                    />
                    <CustomButton
                      title="🚚 Aceptar Pedido"
                      onPress={confirmAcceptOrder}
                      style={styles.modalButton}
                    />
                  </View>
                </View>
              )}
            </View>
          </View>
        </Modal>

        {/* Multiple Orders Selection Modal */}
        <Modal
          visible={showMultiSelectModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowMultiSelectModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.multiSelectModalContent}>
              <View style={styles.multiSelectHeader}>
                <Text style={styles.multiSelectTitle}>Seleccionar Múltiples Pedidos</Text>
                <TouchableOpacity 
                  onPress={() => setShowMultiSelectModal(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={Colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.multiSelectSubtitle}>
                Selecciona pedidos de la misma zona para optimizar tu ruta
              </Text>

              <ScrollView style={styles.multiSelectScrollView}>
                {Object.entries(getOrdersByZone()).map(([zone, orders]) => (
                  <View key={zone} style={styles.zoneSection}>
                    <Text style={styles.zoneTitle}>Zona {zone}</Text>
                    {orders.map((order) => (
                      <TouchableOpacity
                        key={order.id}
                        style={[
                          styles.multiSelectOrderItem,
                          selectedOrders.includes(order.id) && styles.selectedOrderItem
                        ]}
                        onPress={() => toggleOrderSelection(order.id)}
                      >
                        <View style={styles.multiSelectOrderHeader}>
                          <View style={styles.orderCheckbox}>
                            {selectedOrders.includes(order.id) && (
                              <Ionicons name="checkmark" size={16} color={Colors.primary} />
                            )}
                          </View>
                          <View style={styles.multiSelectOrderInfo}>
                            <Text style={styles.multiSelectCustomerName}>{order.customerName}</Text>
                            <Text style={styles.multiSelectAddress}>{order.address}</Text>
                            <View style={styles.multiSelectMeta}>
                              <Text style={styles.multiSelectDistance}>{order.distance}</Text>
                              <Text style={styles.multiSelectPayment}>Bs {(order.total || 0).toFixed(2)}</Text>
                            </View>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </ScrollView>

              <View style={styles.multiSelectFooter}>
                <Text style={styles.selectedCount}>
                  {selectedOrders.length} pedidos seleccionados
                </Text>
                <View style={styles.multiSelectActions}>
                  <CustomButton
                    title="Cancelar"
                    onPress={() => {
                      setShowMultiSelectModal(false);
                      setSelectedOrders([]);
                    }}
                    variant="secondary"
                    size="small"
                    style={styles.multiSelectCancelButton}
                  />
                  <CustomButton
                    title={`Aceptar ${selectedOrders.length}`}
                    onPress={confirmMultipleOrders}
                    disabled={selectedOrders.length === 0}
                    size="small"
                    style={styles.multiSelectConfirmButton}
                  />
                </View>
              </View>
            </View>
          </View>
        </Modal>

        {/* Delivery Details Modal */}
        <Modal
          visible={showDeliveryDetailsModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDeliveryDetailsModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.deliveryDetailsModalContent}>
              <View style={styles.deliveryDetailsHeader}>
                <Text style={styles.deliveryDetailsTitle}>📦 Detalles de la Entrega</Text>
                <TouchableOpacity 
                  onPress={() => setShowDeliveryDetailsModal(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={Colors.text} />
                </TouchableOpacity>
              </View>

              {selectedDeliveryDetails && (
                <ScrollView style={styles.deliveryDetailsScrollView}>
                  <View style={styles.deliveryDetailsContent}>
                    {/* Customer Info */}
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>👤 Cliente</Text>
                      <Text style={styles.detailText}>{selectedDeliveryDetails.customerName}</Text>
                    </View>

                    {/* Address */}
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>📍 Dirección de Entrega</Text>
                      <Text style={styles.detailText}>{selectedDeliveryDetails.address}</Text>
                    </View>

                    {/* Zone & Distance */}
                    <View style={styles.detailRow}>
                      <View style={styles.detailSection}>
                        <Text style={styles.detailSectionTitle}>🌍 Zona</Text>
                        <Text style={styles.detailText}>{selectedDeliveryDetails.zone}</Text>
                      </View>
                      <View style={styles.detailSection}>
                        <Text style={styles.detailSectionTitle}>📏 Distancia</Text>
                        <Text style={styles.detailText}>{selectedDeliveryDetails.distance}</Text>
                      </View>
                    </View>

                    {/* Order Details */}
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>🛍️ Productos a Entregar</Text>
                      <View style={styles.productsList}>
                        {selectedDeliveryDetails.orderDetails?.map((item, index) => (
                          <View key={index} style={styles.productItem}>
                            <Text style={styles.productBullet}>•</Text>
                            <Text style={styles.productText}>{item}</Text>
                          </View>
                        ))}
                      </View>
                    </View>

                    {/* Payment Info */}
                    <View style={styles.detailRow}>
                      <View style={styles.detailSection}>
                        <Text style={styles.detailSectionTitle}>💰 Total</Text>
                        <Text style={styles.detailTotal}>Bs {(selectedDeliveryDetails.total || 0).toFixed(2)}</Text>
                      </View>
                      <View style={styles.detailSection}>
                        <Text style={styles.detailSectionTitle}>⏱️ Tiempo Estimado</Text>
                        <Text style={styles.detailText}>{selectedDeliveryDetails.estimatedTime}</Text>
                      </View>
                    </View>

                    {/* Pickup Location */}
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>🏪 Lugar de Recogida</Text>
                      <Text style={styles.detailText}>{selectedDeliveryDetails.pickup}</Text>
                    </View>

                    {/* Status */}
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>📋 Estado</Text>
                      <View style={styles.statusContainer}>
                        <Text style={styles.statusText}>{getStatusText(selectedDeliveryDetails.status)}</Text>
                      </View>
                    </View>
                  </View>
                </ScrollView>
              )}

              <View style={styles.deliveryDetailsActions}>
                <CustomButton
                  title="Llamar Cliente"
                  onPress={() => {
                    // Acción de llamar
                    setShowDeliveryDetailsModal(false);
                  }}
                  variant="secondary"
                  size="small"
                  style={styles.detailActionButton}
                />
                <CustomButton
                  title="Navegar"
                  onPress={() => {
                    setShowDeliveryDetailsModal(false);
                    handleNavigateToDelivery(selectedDeliveryDetails);
                  }}
                  size="small"
                  style={styles.detailActionButton}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* Map Navigation Modal */}
        <Modal
          visible={showMapModal}
          transparent={false}
          animationType="slide"
          onRequestClose={() => setShowMapModal(false)}
        >
          <SafeAreaView style={styles.mapModalContainer}>
            <View style={styles.mapHeader}>
              <TouchableOpacity 
                onPress={() => setShowMapModal(false)}
                style={styles.mapCloseButton}
              >
                <Ionicons name="arrow-back" size={24} color={Colors.text} />
              </TouchableOpacity>
              <Text style={styles.mapTitle}>
                📍 Navegación a Entrega
              </Text>
              <TouchableOpacity 
                onPress={getCurrentLocation}
                style={styles.mapRefreshButton}
                disabled={isGettingLocation}
              >
                <Ionicons 
                  name={isGettingLocation ? "refresh" : "location"} 
                  size={24} 
                  color={isGettingLocation ? Colors.primary : Colors.text} 
                />
              </TouchableOpacity>
            </View>

            {selectedDeliveryLocation && (
              <View style={styles.mapInfoCard}>
                <Text style={styles.mapCustomerName}>
                  {selectedDeliveryLocation.customerName}
                </Text>
                <Text style={styles.mapAddress}>
                  {selectedDeliveryLocation.address}
                </Text>
                <View style={styles.mapMetaInfo}>
                  <Text style={styles.mapDistance}>📏 {selectedDeliveryLocation.distance}</Text>
                  <Text style={styles.mapZone}>🌍 Zona {selectedDeliveryLocation.zone}</Text>
                  <Text style={styles.mapTotal}>💰 Bs {(selectedDeliveryLocation.total || 0).toFixed(2)}</Text>
                </View>
              </View>
            )}

            {/* Indicador de estado de ubicación */}
            <View style={styles.locationStatusCard}>
              <View style={styles.locationStatusHeader}>
                <Ionicons 
                  name={currentLocation ? "location" : "location-outline"} 
                  size={16} 
                  color={currentLocation ? Colors.success : Colors.warning} 
                />
                <Text style={styles.locationStatusTitle}>
                  Estado de Ubicación
                </Text>
              </View>
              
              {isGettingLocation ? (
                <Text style={styles.locationStatusText}>
                  🔄 Obteniendo ubicación...
                </Text>
              ) : (
                <>
                  <Text style={[
                    styles.locationStatusText,
                    { color: locationPermission === 'granted' ? Colors.success : Colors.warning }
                  ]}>
                    {locationPermission === 'granted' ? '✅ Permisos concedidos' : '⚠️ Sin permisos de ubicación'}
                  </Text>
                  <Text style={styles.locationStatusText}>
                    {currentLocation ? (
                      locationPermission === 'granted' && 
                      currentLocation.coords.latitude >= -22.9 && 
                      currentLocation.coords.latitude <= -9.7 &&
                      currentLocation.coords.longitude >= -69.6 && 
                      currentLocation.coords.longitude <= -57.5
                        ? '🇧🇴 Ubicación real en Bolivia'
                        : '🌍 Ubicación simulada en Bolivia'
                    ) : '❌ Sin ubicación disponible'}
                  </Text>
                </>
              )}
            </View>

            <View style={styles.mapContainer}>
              {selectedDeliveryLocation && (
                <WebView
                  source={{
                    html: `
                      <!DOCTYPE html>
                      <html>
                      <head>
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Mapa de Entrega - Bolivia</title>
                        <style>
                          body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
                          #map { height: 100vh; width: 100%; }
                          .loading {
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            transform: translate(-50%, -50%);
                            background: rgba(255,255,255,0.9);
                            padding: 20px;
                            border-radius: 10px;
                            text-align: center;
                            z-index: 1000;
                          }
                        </style>
                        <script src="https://unpkg.com/leaflet@1.7.1/dist/leaflet.js"></script>
                        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css" />
                      </head>
                      <body>
                        <div id="loading" class="loading">
                          <h3>🗺️ Cargando Mapa de Bolivia...</h3>
                          <p>Obteniendo tu ubicación actual</p>
                        </div>
                        <div id="map"></div>
                        <script>
                          // Coordenadas de la entrega en Bolivia
                          const deliveryLat = ${selectedDeliveryLocation.coordinates?.lat || -16.5000};
                          const deliveryLng = ${selectedDeliveryLocation.coordinates?.lng || -68.1500};
                          
                          // Verificar si es una ubicación especial (cualquiera de las 4 cercanas)
                          const specialLocations = [
                            { lat: -19.047233201133366, lng: -65.25838804336756, name: 'Principal' },
                            { lat: -19.052362980767942, lng: -65.26737153255907, name: 'Norte' },
                            { lat: -19.03627265302542, lng: -65.24270935453428, name: 'Sur' },
                            { lat: -19.037269885386554, lng: -65.26621446465191, name: 'Centro' }
                          ];
                          
                          const currentSpecialLocation = specialLocations.find(loc => 
                            Math.abs(deliveryLat - loc.lat) < 0.001 && Math.abs(deliveryLng - loc.lng) < 0.001
                          );
                          
                          const isSpecialLocation = !!currentSpecialLocation;
                          
                          // Ubicación actual (real o simulada)
                          const currentLat = ${currentLocation?.coords?.latitude || -16.5000};
                          const currentLng = ${currentLocation?.coords?.longitude || -68.1500};
                          
                          // Verificar si tenemos ubicación real o simulada
                          const isRealLocation = ${currentLocation ? 'true' : 'false'};
                          const hasLocationPermission = ${locationPermission === 'granted' ? 'true' : 'false'};
                          
                          // Inicializar mapa centrado entre las dos ubicaciones
                          const centerLat = (deliveryLat + currentLat) / 2;
                          const centerLng = (deliveryLng + currentLng) / 2;
                          const map = L.map('map').setView([centerLat, centerLng], 12);
                          
                          // Agregar capa de mapa (OpenStreetMap - muestra Bolivia correctamente)
                          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                            attribution: '© OpenStreetMap contributors | Ubicación: Bolivia 🇧🇴',
                            maxZoom: 19
                          }).addTo(map);
                          
                          // Marcador personalizado para la entrega
                          const deliveryIcon = L.divIcon({
                            html: \`<div style="background-color: \${isSpecialLocation ? '#e74c3c' : '#3498db'}; width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px; border: 3px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.4);">\${isSpecialLocation ? '🎯' : '📦'}</div>\`,
                            iconSize: [41, 41],
                            iconAnchor: [20, 20]
                          });
                          
                          // Agregar marcador de entrega
                          L.marker([deliveryLat, deliveryLng], {icon: deliveryIcon})
                            .addTo(map)
                            .bindPopup(\`
                              <div style="text-align: center; min-width: 220px;">
                                <h3 style="margin: 0 0 10px 0; color: \${isSpecialLocation ? '#e74c3c' : '#3498db'};">\${isSpecialLocation ? '🎯 Ubicación Especial' : '🎯 Punto de Entrega'}</h3>
                                <p style="margin: 5px 0; font-weight: bold; font-size: 16px;">${selectedDeliveryLocation.customerName}</p>
                                <p style="margin: 5px 0; color: #666; font-size: 14px;">${selectedDeliveryLocation.address}</p>
                                \${isSpecialLocation ? 
                                  \`<p style="margin: 5px 0; color: #e74c3c; font-weight: bold;">📍 Zona \${currentSpecialLocation.name}</p>\` : 
                                  '<p style="margin: 5px 0; color: #888;">🌍 Zona ${selectedDeliveryLocation.zone}</p>'
                                }
                                <p style="margin: 10px 0 0 0; color: \${isSpecialLocation ? '#e74c3c' : '#3498db'}; font-weight: bold; font-size: 16px;">💰 Bs ${(selectedDeliveryLocation.total || 0).toFixed(2)}</p>
                                <p style="margin: 5px 0 0 0; color: #27ae60; font-size: 12px;">🇧🇴 Bolivia</p>
                                \${isSpecialLocation ? 
                                  '<p style="margin: 5px 0 0 0; color: #e74c3c; font-size: 11px; font-weight: bold;">⭐ Área Personalizada</p>' : 
                                  ''
                                }
                              </div>
                            \`)
                            .openPopup();
                          
                          // Marcador para ubicación actual
                          const currentIcon = L.divIcon({
                            html: \`<div style="background-color: \${isRealLocation ? '#27ae60' : '#f39c12'}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 16px; border: 3px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.4);">🚚</div>\`,
                            iconSize: [36, 36],
                            iconAnchor: [18, 18]
                          });
                          
                          const locationText = isRealLocation ? 'Tu Ubicación Real' : 'Ubicación Simulada';
                          const locationSubtext = hasLocationPermission ? 
                            (isRealLocation ? 'GPS Activo 📡' : 'Sin señal GPS') : 
                            'Permisos no concedidos';
                          
                          L.marker([currentLat, currentLng], {icon: currentIcon})
                            .addTo(map)
                            .bindPopup(\`
                              <div style="text-align: center; min-width: 180px;">
                                <h4 style="margin: 0; color: \${isRealLocation ? '#27ae60' : '#f39c12'};">📍 \${locationText}</h4>
                                <p style="margin: 5px 0; font-size: 14px;">Repartidor</p>
                                <p style="margin: 5px 0 0 0; color: #888; font-size: 12px;">\${locationSubtext}</p>
                                <p style="margin: 5px 0 0 0; color: #e74c3c; font-size: 12px;">📍 Bolivia</p>
                              </div>
                            \`);
                          
                          // Calcular distancia real
                          function calculateDistance(lat1, lon1, lat2, lon2) {
                            const R = 6371; // Radio de la Tierra en km
                            const dLat = (lat2 - lat1) * Math.PI / 180;
                            const dLon = (lon2 - lon1) * Math.PI / 180;
                            const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                                    Math.sin(dLon/2) * Math.sin(dLon/2);
                            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                            return R * c;
                          }
                          
                          const realDistance = calculateDistance(currentLat, currentLng, deliveryLat, deliveryLng);
                          
                          // Verificar si debemos usar ruta por carretera o directa
                          const useRoadRoute = ${routeType === 'road' ? 'true' : 'false'};
                          
                          // Función para obtener ruta real usando OpenRouteService (gratuito)
                          async function getRealRoute() {
                            if (!useRoadRoute) {
                              // Si el usuario eligió ruta directa, no hacer petición API
                              return false;
                            }
                            
                            try {
                              // API Key gratuita de OpenRouteService (limitada pero funcional)
                              // En producción, registrar en https://openrouteservice.org/ para obtener tu propia key
                              const apiKey = '5b3ce3597851110001cf6248YOUR_API_KEY_HERE';
                              
                              // Usar OSRM (Open Source Routing Machine) - completamente gratuito
                              const routeUrl = \`https://router.project-osrm.org/route/v1/driving/\${currentLng},\${currentLat};\${deliveryLng},\${deliveryLat}?overview=full&geometries=geojson\`;
                              
                              const response = await fetch(routeUrl);
                              const data = await response.json();
                              
                              if (data.routes && data.routes.length > 0) {
                                const route = data.routes[0];
                                const coordinates = route.geometry.coordinates;
                                
                                // Convertir coordenadas [lng, lat] a [lat, lng] para Leaflet
                                const leafletCoords = coordinates.map(coord => [coord[1], coord[0]]);
                                
                                // Dibujar ruta real
                                const routeLine = L.polyline(leafletCoords, {
                                  color: isSpecialLocation ? '#e74c3c' : (isRealLocation ? '#27ae60' : '#f39c12'),
                                  weight: isSpecialLocation ? 6 : 5,
                                  opacity: 0.8,
                                  dashArray: isSpecialLocation ? '15, 5' : '10, 5'
                                }).addTo(map);
                                
                                // Información de la ruta real
                                const routeDistance = (route.distance / 1000).toFixed(2); // metros a km
                                const routeDuration = Math.round(route.duration / 60); // segundos a minutos
                                
                                // Actualizar información de distancia
                                updateDistanceInfo(routeDistance, routeDuration, true);
                                
                                // Ajustar vista para mostrar toda la ruta
                                map.fitBounds(routeLine.getBounds().pad(0.1));
                                
                                return true;
                              }
                            } catch (error) {
                              console.log('Error obteniendo ruta real:', error);
                              return false;
                            }
                            return false;
                          }
                          
                          // Función para actualizar información de distancia
                          function updateDistanceInfo(distance, duration, isRealRoute) {
                            const distanceControl = document.querySelector('.distance-info');
                            if (distanceControl) {
                              const specialLocationText = isSpecialLocation ? \`⭐ Zona \${currentSpecialLocation.name} - \` : '';
                              const routeColor = isSpecialLocation ? '#e74c3c' : '#3498db';
                              
                              distanceControl.innerHTML = \`
                                <div style="background: rgba(255,255,255,0.95); padding: 12px; border-radius: 10px; box-shadow: 0 3px 8px rgba(0,0,0,0.25); min-width: 160px;">
                                  <p style="margin: 0; font-weight: bold; color: \${routeColor}; font-size: 14px;">
                                    \${specialLocationText}\${isRealRoute ? '🛣️ Ruta por Carretera' : '📏 Distancia Directa'}
                                  </p>
                                  <p style="margin: 3px 0 0 0; font-size: 20px; font-weight: bold; color: #2c3e50;">
                                    \${distance} km
                                  </p>
                                  \${duration ? \`<p style="margin: 2px 0 0 0; font-size: 13px; color: #7f8c8d;">⏱️ ~\${duration} min</p>\` : ''}
                                  <p style="margin: 3px 0 0 0; font-size: 11px; color: #95a5a6;">🇧🇴 Bolivia</p>
                                  \${isSpecialLocation ? '<p style="margin: 2px 0 0 0; font-size: 10px; color: #e74c3c; font-weight: bold;">📍 Área Personalizada</p>' : ''}
                                </div>
                              \`;
                            }
                          }
                          
                          // Dibujar ruta inicial (línea recta como fallback)
                          const routePoints = [
                            [currentLat, currentLng],
                            [deliveryLat, deliveryLng]
                          ];
                          
                          const fallbackRoute = L.polyline(routePoints, {
                            color: isSpecialLocation ? '#e74c3c' : (isRealLocation ? '#27ae60' : '#f39c12'),
                            weight: isSpecialLocation ? 5 : 4,
                            opacity: 0.6,
                            dashArray: isSpecialLocation ? '20, 10' : '15, 10'
                          }).addTo(map);
                          
                          // Agregar información de distancia inicial
                          const distanceControl = L.control({position: 'bottomleft'});
                          distanceControl.onAdd = function(map) {
                            const div = L.DomUtil.create('div', 'distance-info');
                            div.innerHTML = \`
                              <div style="background: rgba(255,255,255,0.9); padding: 10px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.2);">
                                <p style="margin: 0; font-weight: bold; color: #f39c12;">� Calculando ruta...</p>
                                <p style="margin: 2px 0 0 0; font-size: 18px; font-weight: bold;">\${realDistance.toFixed(2)} km</p>
                                <p style="margin: 2px 0 0 0; font-size: 12px; color: #888;">🇧🇴 Bolivia</p>
                              </div>
                            \`;
                            return div;
                          };
                          distanceControl.addTo(map);
                          
                          // Intentar obtener ruta real
                          if (useRoadRoute) {
                            getRealRoute().then(success => {
                              if (success) {
                                // Remover ruta de fallback si se obtuvo la ruta real
                                map.removeLayer(fallbackRoute);
                                console.log('✅ Ruta real por carreteras obtenida');
                              } else {
                                console.log('⚠️ Error en API de rutas, usando ruta directa');
                                updateDistanceInfo(realDistance.toFixed(2), null, false);
                              }
                            });
                          } else {
                            // Usuario eligió ruta directa
                            console.log('📏 Mostrando ruta directa por elección del usuario');
                            updateDistanceInfo(realDistance.toFixed(2), null, false);
                          }
                          
                          // Ajustar vista para mostrar ambos puntos
                          const group = new L.featureGroup([
                            L.marker([currentLat, currentLng]),
                            L.marker([deliveryLat, deliveryLng])
                          ]);
                          map.fitBounds(group.getBounds().pad(0.1));
                          
                          // Ocultar loading cuando el mapa esté listo
                          map.whenReady(function() {
                            setTimeout(() => {
                              const loading = document.getElementById('loading');
                              if (loading) loading.style.display = 'none';
                            }, 1000);
                          });
                        </script>
                      </body>
                      </html>
                    `
                  }}
                  style={styles.webView}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                />
              )}
            </View>

            <View style={styles.mapActions}>
              <CustomButton
                title={`${routeType === 'road' ? '🛣️ Ruta por Carretera' : '📏 Línea Directa'}`}
                onPress={() => {
                  const newRouteType = routeType === 'road' ? 'direct' : 'road';
                  setRouteType(newRouteType);
                  // Recargar el mapa con el nuevo tipo de ruta
                  setSelectedDeliveryLocation({...selectedDeliveryLocation, forceUpdate: Date.now()});
                }}
                variant="outline"
                size="small"
                style={styles.mapActionButton}
              />
              <CustomButton
                title="📞 Llamar Cliente"
                onPress={() => {
                  Alert.alert(
                    'Llamar Cliente',
                    `¿Deseas llamar a ${selectedDeliveryLocation?.customerName}?`,
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Llamar', onPress: () => console.log('Llamando...') }
                    ]
                  );
                }}
                variant="secondary"
                size="small"
                style={styles.mapActionButton}
              />
              <CustomButton
                title="✅ Marcar como Entregado"
                onPress={() => {
                  setShowMapModal(false);
                  if (selectedDeliveryLocation.id === currentDelivery?.id) {
                    handleCompleteDelivery();
                  } else {
                    Alert.alert('Información', 'Esta entrega está en cola. Completa la entrega actual primero.');
                  }
                }}
                size="small"
                style={styles.mapActionButton}
              />
            </View>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.text,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
    borderWidth: 1,
    borderColor: Colors.success + '30',
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    backgroundColor: Colors.success,
    borderRadius: 4,
    marginRight: Sizes.xs,
  },
  statusText: {
    fontSize: Sizes.body,
    color: Colors.success,
    fontWeight: '600',
  },
  currentDeliveryCard: {
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
  },
  currentDeliveryGradient: {
    padding: Sizes.md,
  },
  currentDeliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  currentDeliveryTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Sizes.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    fontWeight: '600',
  },
  currentCustomerName: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.surface,
    marginBottom: 4,
  },
  currentAddress: {
    fontSize: Sizes.body,
    color: Colors.surface,
    opacity: 0.9,
    marginBottom: Sizes.md,
  },
  currentDeliveryActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: Sizes.sm,
  },
  actionButtonText: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    marginTop: 4,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
  },
  statCard: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  statNumber: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  section: {
    marginBottom: Sizes.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.md,
  },
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
  },
  sectionLink: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '500',
  },
  ordersList: {
    paddingHorizontal: Sizes.lg,
  },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    marginBottom: Sizes.md,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Sizes.sm,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  orderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distance: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  metaIcon: {
    marginLeft: Sizes.sm,
  },
  estimatedTime: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  priorityBadge: {
    paddingHorizontal: Sizes.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: Sizes.caption,
    fontWeight: 'bold',
  },
  address: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginBottom: Sizes.sm,
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderInfo: {
    flex: 1,
  },
  itemCount: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  orderTotal: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  acceptButton: {
    paddingHorizontal: Sizes.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Sizes.lg, 
  },  
  
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    width: '100%', // Aumentar el ancho
    maxWidth: 600, // Aumentar el ancho máximo
    minHeight: 800, // Añadir altura mínima
    maxHeight: '100%', // Aumentar altura máxima
  },
  
  modalHeader: {
    padding: Sizes.xl, // Aumentar padding
    paddingBottom: Sizes.lg,
    alignItems: 'center',
  },
  
  modalTitle: {
    fontSize: Sizes.heading, // Aumentar tamaño de fuente
    fontWeight: 'bold',
    color: Colors.surface,
    marginTop: Sizes.md,
  },
  
  modalBody: {
    padding: Sizes.xl, // Aumentar padding
    paddingTop: Sizes.lg,
    flex: 1, // Permitir que el body se expanda
  },
  
  modalScrollView: {
    flex: 1,
    marginBottom: Sizes.lg, // Separar del footer
  },
  
  modalScrollContent: {
    flexGrow: 1,
    paddingBottom: Sizes.lg,
  },
  
  modalText: {
    fontSize: Sizes.subtitle, // Aumentar tamaño
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Sizes.xl,
    fontWeight: '600',
    lineHeight: 24, // Mejorar legibilidad
  },
  
  orderSummary: {
    backgroundColor: Colors.background,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.xl, // Aumentar padding
    marginBottom: Sizes.lg,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  
  summaryItem: {
    fontSize: Sizes.title, // Aumentar tamaño
    color: Colors.text,
    marginBottom: Sizes.md, // Aumentar espaciado
    lineHeight: 28,
    
  },
  
  orderDetailsList: {
    marginTop: Sizes.lg,
    paddingTop: Sizes.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
  },
  
  orderDetailsTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
  },
  
  orderDetailItem: {
    fontSize: Sizes.title, // Aumentar tamaño
    color: Colors.textSecondary,
   
    paddingLeft: Sizes.md,
    lineHeight: 24,
  },
  
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.lg, // Aumentar separación
  
    paddingHorizontal: Sizes.lg,
   
    paddingBottom: 150,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '15',
    backgroundColor: Colors.surface, // Asegurar fondo
  },
  
  modalButton: {
    flex: 1,
    minHeight: 56, 
    marginHorizontal: -7,
    marginStart: -10
  },
  earningsCard: {
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  earningsGradient: {
    padding: Sizes.lg,
  },
  earningsContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  earningsItem: {
    alignItems: 'center',
  },
  earningsLabel: {
    fontSize: Sizes.body,
    color: Colors.surface,
    opacity: 0.9,
    marginBottom: 4,
  },
  earningsAmount: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  earningsDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.surface,
    opacity: 0.3,
  },
  welcomeSection: {
    flex: 1,
  },
  statusText: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statusButton: {
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
  },
  statusButtonText: {
    fontSize: Sizes.body,
    color: Colors.surface,
    fontWeight: '600',
  },
  // Multi-select styles
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Sizes.md,
  },
  multiSelectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Sizes.sm,
    paddingVertical: 4,
    borderRadius: Sizes.borderRadius,
    gap: 4,
  },
  multiSelectText: {
    fontSize: Sizes.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
  multiSelectModalContent: {
    backgroundColor: Colors.surface,
    margin: Sizes.md,
    borderRadius: Sizes.cardRadius,
    maxHeight: '85%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  multiSelectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Sizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  multiSelectTitle: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  multiSelectSubtitle: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    paddingHorizontal: Sizes.lg,
    paddingBottom: Sizes.md,
  },
  multiSelectScrollView: {
    maxHeight: 400,
  },
  zoneSection: {
    marginBottom: Sizes.md,
  },
  zoneTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.primary,
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.sm,
    backgroundColor: Colors.primary + '10',
  },
  multiSelectOrderItem: {
    backgroundColor: Colors.background,
    marginHorizontal: Sizes.lg,
    marginVertical: 4,
    borderRadius: Sizes.borderRadius,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOrderItem: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  multiSelectOrderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Sizes.md,
  },
  orderCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Sizes.md,
  },
  multiSelectOrderInfo: {
    flex: 1,
  },
  multiSelectCustomerName: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  multiSelectAddress: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  multiSelectMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  multiSelectDistance: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
  },
  multiSelectPayment: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  multiSelectFooter: {
    padding: Sizes.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  selectedCount: {
    fontSize: Sizes.body,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Sizes.md,
  },
  multiSelectActions: {
    flexDirection: 'row',
    gap: Sizes.md,
  },
  multiSelectCancelButton: {
    flex: 1,
  },
  multiSelectConfirmButton: {
    flex: 2,
  },
  // Accepted orders styles
  totalEarnings: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  acceptedOrdersList: {
    paddingHorizontal: Sizes.lg,
  },
  acceptedOrderCard: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.md,
    marginBottom: Sizes.sm,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  acceptedOrderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  acceptedCustomerName: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.text,
  },
  acceptedOrderPayment: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  acceptedOrderAddress: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  acceptedOrderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  acceptedOrderDistance: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
  },
  acceptedOrderZone: {
    fontSize: Sizes.caption,
    color: Colors.primary,
    fontWeight: '500',
  },
  // Additional deliveries styles
  additionalDeliveriesContainer: {
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.md,
  },
  additionalDeliveryCard: {
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    marginBottom: Sizes.sm,
  },
  additionalDeliveryGradient: {
    padding: Sizes.md,
  },
  additionalDeliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  additionalDeliveryTitle: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  additionalDeliveryContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  additionalDeliveryInfo: {
    flex: 1,
  },
  additionalCustomerName: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.surface,
    marginBottom: 2,
  },
  additionalAddress: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    opacity: 0.9,
    marginBottom: Sizes.xs,
  },
  additionalMeta: {
    flexDirection: 'row',
    gap: Sizes.md,
  },
  additionalDistance: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    opacity: 0.8,
  },
  additionalPayment: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    fontWeight: 'bold',
  },
  additionalActions: {
    flexDirection: 'row',
    gap: Sizes.xs,
  },
  additionalActionButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: Sizes.xs,
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
  },
  // Tap hint styles
  deliveryTapHint: {
    alignItems: 'center',
    marginTop: Sizes.xs,
    marginBottom: Sizes.xs,
  },
  tapHintText: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    opacity: 0.8,
    fontStyle: 'italic',
  },
  tapHintTextSmall: {
    fontSize: 11,
    color: Colors.surface,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  // Delivery details modal styles
  deliveryDetailsModalContent: {
    backgroundColor: Colors.surface,
    margin: Sizes.md,
    borderRadius: Sizes.cardRadius,
    maxHeight: '90%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  deliveryDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Sizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  deliveryDetailsTitle: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
  },
  deliveryDetailsScrollView: {
    maxHeight: 500,
  },
  deliveryDetailsContent: {
    padding: Sizes.lg,
  },
  detailSection: {
    marginBottom: Sizes.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Sizes.lg,
  },
  detailSectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: Sizes.sm,
  },
  detailText: {
    fontSize: Sizes.body,
    color: Colors.text,
    lineHeight: 22,
  },
  detailTotal: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  productsList: {
    backgroundColor: Colors.background,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.md,
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Sizes.xs,
  },
  productBullet: {
    fontSize: Sizes.body,
    color: Colors.primary,
    marginRight: Sizes.sm,
    fontWeight: 'bold',
  },
  productText: {
    fontSize: Sizes.body,
    color: Colors.text,
    flex: 1,
  },
  statusContainer: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  deliveryDetailsActions: {
    flexDirection: 'row',
    padding: Sizes.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Sizes.md,
  },
  detailActionButton: {
    flex: 1,
  },
  // Map modal styles
  mapModalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  mapCloseButton: {
    padding: Sizes.sm,
  },
  mapRefreshButton: {
    padding: Sizes.sm,
  },
  mapTitle: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
  },
  mapHeaderSpacer: {
    width: 40, // Para balancear el botón de cerrar
  },
  mapInfoCard: {
    backgroundColor: Colors.surface,
    margin: Sizes.md,
    padding: Sizes.lg,
    borderRadius: Sizes.cardRadius,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mapCustomerName: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  mapAddress: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginBottom: Sizes.sm,
  },
  mapMetaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mapDistance: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
  },
  mapZone: {
    fontSize: Sizes.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
  mapTotal: {
    fontSize: Sizes.caption,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  locationStatusCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Sizes.md,
    marginBottom: Sizes.sm,
    padding: Sizes.md,
    borderRadius: Sizes.cardRadius,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  locationStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.xs,
  },
  locationStatusTitle: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.text,
    marginLeft: Sizes.xs,
  },
  locationStatusText: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  mapContainer: {
    flex: 1,
    margin: Sizes.md,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  webView: {
    flex: 1,
  },
  mapActions: {
    flexDirection: 'row',
    padding: Sizes.lg,
    gap: Sizes.md,
    backgroundColor: Colors.surface,
  },
  mapActionButton: {
    flex: 1,
  },
});

export default DeliveryHomeScreen;
