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
  Modal,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../services/AuthContext';
import { useOrders } from '../services/OrderContext';
import CustomButton from '../components/CustomButton';
import { Colors, Sizes } from '../constants/Theme';

const OrdersScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { getUserOrders, getActiveOrders, getPastOrders, updateOrderStatus, cancelOrder } = useOrders();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('active'); // 'active' or 'past'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Obtener pedidos del usuario
  const activeOrders = getActiveOrders(user?.id);
  const pastOrders = getPastOrders(user?.id);
  const currentOrders = selectedTab === 'active' ? activeOrders : pastOrders;

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const getStatusIcon = (status) => {
    const statusIcons = {
      pending: { name: 'time', color: Colors.warning },
      preparing: { name: 'restaurant', color: Colors.warning },
      ready: { name: 'checkmark-circle', color: Colors.info },
      delivering: { name: 'bicycle', color: Colors.primary },
      delivered: { name: 'checkmark-done', color: Colors.success },
      cancelled: { name: 'close-circle', color: Colors.error },
    };
    return statusIcons[status] || { name: 'help', color: Colors.textSecondary };
  };

  const getStatusText = (status) => {
    const statusTexts = {
      pending: 'Pendiente',
      preparing: 'Preparando',
      ready: 'Listo',
      delivering: 'En camino',
      delivered: 'Entregado',
      cancelled: 'Cancelado',
    };
    return statusTexts[status] || 'Desconocido';
  };

  const handleOrderPress = (order) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const handleCancelOrder = (orderId) => {
    Alert.alert(
      'Cancelar Pedido',
      '¿Estás seguro que deseas cancelar este pedido?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, Cancelar',
          style: 'destructive',
          onPress: () => {
            cancelOrder(orderId, 'Cancelado por el cliente');
            Alert.alert('Pedido Cancelado', 'Tu pedido ha sido cancelado exitosamente');
          },
        },
      ]
    );
  };

  const handleReorder = (order) => {
    Alert.alert(
      'Repetir Pedido',
      '¿Deseas agregar estos productos al carrito?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Agregar al Carrito',
          onPress: () => {
            navigation.navigate('Cart');
          },
        },
      ]
    );
  };

  const renderOrderItem = ({ item: order }) => {
    const statusInfo = getStatusIcon(order.status);
    const canCancel = ['pending', 'preparing'].includes(order.status);
    
    return (
      <TouchableOpacity 
        style={styles.orderCard} 
        onPress={() => handleOrderPress(order)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={[Colors.surface, Colors.background]}
          style={styles.orderGradient}
        >
          {/* Header del pedido */}
          <View style={styles.orderHeader}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderNumber}>#{order.id}</Text>
              <Text style={styles.orderDate}>
                {new Date(order.createdAt).toLocaleDateString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
            </View>
            
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
              <Ionicons name={statusInfo.name} size={16} color={statusInfo.color} />
              <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {getStatusText(order.status)}
              </Text>
            </View>
          </View>

          {/* Detalles del pedido */}
          <View style={styles.orderDetails}>
            <View style={styles.orderItems}>
              <Text style={styles.itemsTitle}>
                {order.items.length} producto{order.items.length > 1 ? 's' : ''}
              </Text>
              <Text style={styles.itemsList} numberOfLines={2}>
                {order.items.map(item => `${item.name} x${item.quantity}`).join(', ')}
              </Text>
            </View>

            {order.type === 'delivery' && order.deliveryAddress && (
              <View style={styles.addressContainer}>
                <Ionicons name="location" size={16} color={Colors.primary} />
                <Text style={styles.address} numberOfLines={1}>
                  {order.deliveryAddress}
                </Text>
              </View>
            )}
          </View>

          {/* Footer del pedido */}
          <View style={styles.orderFooter}>
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>Bs {order.total.toFixed(2)}</Text>
            </View>

            <View style={styles.actionButtons}>
              {canCancel && selectedTab === 'active' && (
                <TouchableOpacity 
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => handleCancelOrder(order.id)}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
              )}

              {selectedTab === 'past' && (
                <TouchableOpacity 
                  style={[styles.actionButton, styles.reorderButton]}
                  onPress={() => handleReorder(order)}
                >
                  <Text style={styles.reorderButtonText}>Repetir</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <LinearGradient
        colors={Colors.primaryGradient}
        style={styles.emptyIcon}
      >
        <Ionicons 
          name={selectedTab === 'active' ? 'receipt-outline' : 'time-outline'} 
          size={32} 
          color={Colors.surface} 
        />
      </LinearGradient>
      <Text style={styles.emptyTitle}>
        {selectedTab === 'active' ? 'No tienes pedidos activos' : 'No tienes pedidos anteriores'}
      </Text>
      <Text style={styles.emptyMessage}>
        {selectedTab === 'active' 
          ? 'Cuando hagas un pedido, aparecerá aquí'
          : 'Tu historial de pedidos aparecerá aquí'
        }
      </Text>
      {selectedTab === 'active' && (
        <CustomButton
          title="Explorar Menú"
          onPress={() => navigation.navigate('Menu')}
          style={styles.exploreButton}
        />
      )}
    </View>
  );

  return (
    <LinearGradient colors={Colors.backgroundGradient} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Mis Pedidos</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'active' && styles.activeTab]}
            onPress={() => setSelectedTab('active')}
          >
            <Text style={[styles.tabText, selectedTab === 'active' && styles.activeTabText]}>
              Activos ({activeOrders.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'past' && styles.activeTab]}
            onPress={() => setSelectedTab('past')}
          >
            <Text style={[styles.tabText, selectedTab === 'past' && styles.activeTabText]}>
              Historial ({pastOrders.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Lista de pedidos */}
        <FlatList
          data={currentOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.ordersList,
            currentOrders.length === 0 && styles.emptyList
          ]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={renderEmptyState}
        />

        {/* Modal de detalles del pedido */}
        <Modal
          visible={showOrderModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowOrderModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedOrder && (
                <>
                  {/* Header del modal */}
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Detalles del Pedido</Text>
                    <TouchableOpacity 
                      onPress={() => setShowOrderModal(false)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color={Colors.text} />
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={styles.modalScroll}>
                    {/* Información básica */}
                    <View style={styles.modalSection}>
                      <Text style={styles.modalOrderNumber}>#{selectedOrder.id}</Text>
                      <Text style={styles.modalDate}>
                        {new Date(selectedOrder.createdAt).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Text>
                      
                      <View style={styles.modalStatus}>
                        <Ionicons 
                          name={getStatusIcon(selectedOrder.status).name} 
                          size={20} 
                          color={getStatusIcon(selectedOrder.status).color} 
                        />
                        <Text style={[styles.modalStatusText, { color: getStatusIcon(selectedOrder.status).color }]}>
                          {getStatusText(selectedOrder.status)}
                        </Text>
                      </View>
                    </View>

                    {/* Información de entrega */}
                    {selectedOrder.type === 'delivery' && (
                      <View style={styles.modalSection}>
                        <Text style={styles.modalSectionTitle}>Información de Entrega</Text>
                        <View style={styles.deliveryInfo}>
                          <Ionicons name="person" size={16} color={Colors.primary} />
                          <Text style={styles.deliveryText}>{selectedOrder.customerName}</Text>
                        </View>
                        <View style={styles.deliveryInfo}>
                          <Ionicons name="call" size={16} color={Colors.primary} />
                          <Text style={styles.deliveryText}>{selectedOrder.customerPhone}</Text>
                        </View>
                        <View style={styles.deliveryInfo}>
                          <Ionicons name="location" size={16} color={Colors.primary} />
                          <Text style={styles.deliveryText}>{selectedOrder.deliveryAddress}</Text>
                        </View>
                      </View>
                    )}

                    {/* Items del pedido */}
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Productos</Text>
                      {selectedOrder.items.map((item, index) => (
                        <View key={index} style={styles.modalItem}>
                          <View style={styles.modalItemInfo}>
                            <Text style={styles.modalItemName}>{item.name}</Text>
                            <Text style={styles.modalItemQuantity}>Cantidad: {item.quantity}</Text>
                          </View>
                          <Text style={styles.modalItemPrice}>Bs {(item.price * item.quantity).toFixed(2)}</Text>
                        </View>
                      ))}
                    </View>

                    {/* Resumen de costos */}
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Resumen</Text>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal:</Text>
                        <Text style={styles.summaryValue}>Bs {selectedOrder.subtotal.toFixed(2)}</Text>
                      </View>
                      {selectedOrder.deliveryFee > 0 && (
                        <View style={styles.summaryRow}>
                          <Text style={styles.summaryLabel}>Envío:</Text>
                          <Text style={styles.summaryValue}>Bs {selectedOrder.deliveryFee.toFixed(2)}</Text>
                        </View>
                      )}
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Impuestos:</Text>
                        <Text style={styles.summaryValue}>Bs {selectedOrder.tax.toFixed(2)}</Text>
                      </View>
                      <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total:</Text>
                        <Text style={styles.totalValue}>Bs {selectedOrder.total.toFixed(2)}</Text>
                      </View>
                    </View>

                    {/* Acciones */}
                    <View style={styles.modalActions}>
                      {['pending', 'preparing'].includes(selectedOrder.status) && (
                        <CustomButton
                          title="Cancelar Pedido"
                          variant="outline"
                          onPress={() => {
                            setShowOrderModal(false);
                            handleCancelOrder(selectedOrder.id);
                          }}
                          style={styles.modalButton}
                        />
                      )}
                      
                      {selectedOrder.status === 'delivered' && (
                        <CustomButton
                          title="Repetir Pedido"
                          onPress={() => {
                            setShowOrderModal(false);
                            handleReorder(selectedOrder);
                          }}
                          style={styles.modalButton}
                        />
                      )}
                    </View>
                  </ScrollView>
                </>
              )}
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary + '20',
  },
  backButton: {
    padding: Sizes.xs,
  },
  title: {
    fontSize: Sizes.display,
    fontWeight: 'bold',
    color: Colors.text,
  },
  placeholder: {
    width: 32,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    marginHorizontal: Sizes.lg,
    marginVertical: Sizes.md,
    borderRadius: Sizes.borderRadius,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: Sizes.sm,
    paddingHorizontal: Sizes.md,
    borderRadius: Sizes.borderRadius - 2,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: Colors.surface,
    fontWeight: 'bold',
  },
  ordersList: {
    paddingHorizontal: Sizes.lg,
    paddingBottom: Sizes.xxl,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  orderCard: {
    marginBottom: Sizes.md,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderGradient: {
    padding: Sizes.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Sizes.sm,
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
  },
  orderDate: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.sm,
    paddingVertical: Sizes.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: Sizes.caption,
    fontWeight: '600',
    marginLeft: 4,
  },
  orderDetails: {
    marginBottom: Sizes.sm,
  },
  orderItems: {
    marginBottom: Sizes.xs,
  },
  itemsTitle: {
    fontSize: Sizes.body,
    fontWeight: '600',
    color: Colors.text,
  },
  itemsList: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  address: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
    paddingTop: Sizes.sm,
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  totalAmount: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Sizes.xs,
  },
  actionButton: {
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.xs,
    borderRadius: Sizes.borderRadius,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: Colors.error,
    backgroundColor: 'transparent',
  },
  cancelButtonText: {
    color: Colors.error,
    fontSize: Sizes.body,
    fontWeight: '600',
  },
  reorderButton: {
    backgroundColor: Colors.primary,
  },
  reorderButtonText: {
    color: Colors.surface,
    fontSize: Sizes.body,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Sizes.xxl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.lg,
  },
  emptyTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Sizes.lg,
    paddingHorizontal: Sizes.lg,
  },
  exploreButton: {
    marginTop: Sizes.md,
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
    width: '100%',
    maxHeight: '90%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Sizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary + '20',
  },
  modalTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: Sizes.xs,
  },
  modalScroll: {
    flex: 1,
  },
  modalSection: {
    padding: Sizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  modalOrderNumber: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  modalDate: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  modalStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Sizes.sm,
  },
  modalStatusText: {
    fontSize: Sizes.body,
    fontWeight: '600',
    marginLeft: 4,
  },
  modalSectionTitle: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.xs,
  },
  deliveryText: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginLeft: Sizes.xs,
    flex: 1,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Sizes.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  modalItemInfo: {
    flex: 1,
  },
  modalItemName: {
    fontSize: Sizes.body,
    fontWeight: '600',
    color: Colors.text,
  },
  modalItemQuantity: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
  },
  modalItemPrice: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Sizes.xs,
  },
  summaryLabel: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: Sizes.body,
    color: Colors.text,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
    paddingTop: Sizes.sm,
    marginTop: Sizes.xs,
  },
  totalLabel: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
  },
  totalValue: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  modalActions: {
    padding: Sizes.lg,
    gap: Sizes.sm,
  },
  modalButton: {
    width: '100%',
  },
});

export default OrdersScreen;