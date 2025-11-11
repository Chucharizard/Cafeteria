import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  Image,
  Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Sizes } from '../constants/Theme';
import { useAuth } from '../services/AuthContext';
import CustomButton from '../components/CustomButton';

// Mock data para entregas completadas
const completedDeliveries = [
  {
    id: 1,
    orderNumber: '#DEL001',
    customer: 'María García',
    address: 'Av. Principal 123, Centro',
    total: 110.00,
    tip: 15.00,
    date: '2024-01-15',
    time: '14:30',
    rating: 5,
    items: ['Cappuccino x2', 'Croissant x1']
  },
  {
    id: 2,
    orderNumber: '#DEL002',
    customer: 'Carlos Rodríguez',
    address: 'Calle 45 #67-89, Norte',
    total: 60.00,
    tip: 10.00,
    date: '2024-01-15',
    time: '16:45',
    rating: 4,
    items: ['Americano x1', 'Muffin x2']
  },
  {
    id: 3,
    orderNumber: '#DEL003',
    customer: 'Ana López',
    address: 'Carrera 15 #23-45, Sur',
    total: 85.00,
    tip: 8.00,
    date: '2024-01-14',
    time: '11:15',
    rating: 5,
    items: ['Latte x1', 'Sandwich x1', 'Cookie x3']
  }
];

export const DeliveryOrdersScreen = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const showOrderDetails = (order) => {
    setSelectedOrder(order);
    setModalVisible(true);
  };

  const OrderCard = ({ order }) => (
    <TouchableOpacity 
      style={styles.orderCard}
      onPress={() => showOrderDetails(order)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <Text style={styles.customerName}>{order.customer}</Text>
        </View>
        <View style={styles.orderAmount}>
          <Text style={styles.totalAmount}>Bs {order.total.toFixed(2)}</Text>
          <Text style={styles.tipAmount}>Propina: Bs {order.tip.toFixed(2)}</Text>
        </View>
      </View>
      
      <View style={styles.orderInfo}>
        <View style={styles.addressContainer}>
          <Ionicons name="location" size={16} color={Colors.primary} />
          <Text style={styles.address}>{order.address}</Text>
        </View>
        
        <View style={styles.orderFooter}>
          <Text style={styles.dateTime}>{order.date} - {order.time}</Text>
          <View style={styles.rating}>
            {[...Array(5)].map((_, i) => (
              <Ionicons
                key={i}
                name={i < order.rating ? "star" : "star-outline"}
                size={16}
                color={Colors.accent}
              />
            ))}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={Colors.backgroundGradient} style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>Historial de Entregas</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>15</Text>
            <Text style={styles.statLabel}>Entregas Hoy</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>Bs 315.00</Text>
            <Text style={styles.statLabel}>Ganado Hoy</Text>
          </View>
        </View>

        <View style={styles.ordersContainer}>
          {completedDeliveries.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedOrder && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Detalle de Entrega</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color={Colors.text} />
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.modalOrderNumber}>{selectedOrder.orderNumber}</Text>
                <Text style={styles.modalCustomer}>{selectedOrder.customer}</Text>
                <Text style={styles.modalAddress}>{selectedOrder.address}</Text>
                
                <View style={styles.modalItems}>
                  <Text style={styles.modalItemsTitle}>Productos:</Text>
                  {selectedOrder.items.map((item, index) => (
                    <Text key={index} style={styles.modalItem}>• {item}</Text>
                  ))}
                </View>
                
                <View style={styles.modalTotals}>
                  <View style={styles.modalTotalRow}>
                    <Text style={styles.modalTotalLabel}>Total Pedido:</Text>
                    <Text style={styles.modalTotalValue}>Bs {selectedOrder.total.toFixed(2)}</Text>
                  </View>
                  <View style={styles.modalTotalRow}>
                    <Text style={styles.modalTotalLabel}>Propina:</Text>
                    <Text style={styles.modalTotalValue}>Bs {selectedOrder.tip.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.modalTotalRow, styles.finalTotal]}>
                    <Text style={styles.modalFinalLabel}>Tu Ganancia:</Text>
                    <Text style={styles.modalFinalValue}>Bs {(selectedOrder.tip + 10).toFixed(2)}</Text>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
};

export const DeliveryProfileScreen = () => {
  const { logout } = useAuth();
  const [earnings, setEarnings] = useState({
    today: 315.00,
    week: 1950.00,
    month: 8050.00
  });

  const [stats, setStats] = useState({
    totalDeliveries: 342,
    rating: 4.8,
    onTimeRate: 96
  });

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar Sesión', onPress: logout, style: 'destructive' }
      ]
    );
  };

  const ProfileOption = ({ icon, title, onPress, showArrow = true }) => (
    <TouchableOpacity style={styles.profileOption} onPress={onPress}>
      <View style={styles.profileOptionLeft}>
        <Ionicons name={icon} size={24} color={Colors.primary} />
        <Text style={styles.profileOptionText}>{title}</Text>
      </View>
      {showArrow && <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />}
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={Colors.backgroundGradient} style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header del perfil */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: 'https://api.dicebear.com/7.x/personas/png?seed=delivery' }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.cameraButton}>
              <Ionicons name="camera" size={16} color={Colors.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>Carlos Delivery</Text>
          <Text style={styles.profileEmail}>carlos.delivery@cafeteria.com</Text>
          <Text style={styles.profilePhone}>+57 300 123 4567</Text>
        </View>

        {/* Estadísticas de ganancias */}
        <View style={styles.earningsSection}>
          <Text style={styles.sectionTitle}>Ganancias</Text>
          <View style={styles.earningsGrid}>
            <View style={styles.earningCard}>
              <Text style={styles.earningAmount}>Bs {earnings.today.toFixed(2)}</Text>
              <Text style={styles.earningLabel}>Hoy</Text>
            </View>
            <View style={styles.earningCard}>
              <Text style={styles.earningAmount}>Bs {earnings.week.toFixed(2)}</Text>
              <Text style={styles.earningLabel}>Esta Semana</Text>
            </View>
            <View style={styles.earningCard}>
              <Text style={styles.earningAmount}>Bs {earnings.month.toFixed(2)}</Text>
              <Text style={styles.earningLabel}>Este Mes</Text>
            </View>
          </View>
        </View>

        {/* Estadísticas de rendimiento */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Tu Rendimiento</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalDeliveries}</Text>
              <Text style={styles.statLabel}>Entregas Totales</Text>
            </View>
            <View style={styles.statItem}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={20} color={Colors.accent} />
                <Text style={styles.statValue}>{stats.rating}</Text>
              </View>
              <Text style={styles.statLabel}>Calificación</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.onTimeRate}%</Text>
              <Text style={styles.statLabel}>Puntualidad</Text>
            </View>
          </View>
        </View>

        {/* Opciones del perfil */}
        <View style={styles.optionsSection}>
          <Text style={styles.sectionTitle}>Mi Cuenta</Text>
          
          <ProfileOption
            icon="person-outline"
            title="Información Personal"
            onPress={() => Alert.alert('Información', 'Editar información personal')}
          />
          
          <ProfileOption
            icon="car-outline"
            title="Mi Vehículo"
            onPress={() => Alert.alert('Vehículo', 'Gestionar información del vehículo')}
          />
          
          <ProfileOption
            icon="document-text-outline"
            title="Documentos"
            onPress={() => Alert.alert('Documentos', 'Ver y actualizar documentos')}
          />
          
          <ProfileOption
            icon="cash-outline"
            title="Métodos de Pago"
            onPress={() => Alert.alert('Pagos', 'Gestionar métodos de pago')}
          />
          
          <ProfileOption
            icon="help-circle-outline"
            title="Ayuda y Soporte"
            onPress={() => Alert.alert('Soporte', 'Contactar con soporte')}
          />
          
          <ProfileOption
            icon="settings-outline"
            title="Configuración"
            onPress={() => Alert.alert('Configuración', 'Ajustes de la aplicación')}
          />
        </View>

        {/* Botón de cerrar sesión */}
        <View style={styles.logoutSection}>
          <CustomButton
            title="Cerrar Sesión"
            onPress={handleLogout}
            style={styles.logoutButton}
            textStyle={styles.logoutButtonText}
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: Sizes.md,
  },
  title: {
    fontSize: Sizes.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.lg,
    textAlign: 'center',
  },
  
  // Historial de entregas
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Sizes.lg,
  },
  statCard: {
    backgroundColor: Colors.cardBackground,
    padding: Sizes.md,
    borderRadius: 12,
    flex: 0.48,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: Sizes.lg,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  ordersContainer: {
    gap: Sizes.md,
  },
  orderCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: Sizes.md,
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Sizes.sm,
  },
  orderNumber: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  customerName: {
    fontSize: Sizes.sm,
    color: Colors.text,
    marginTop: 2,
  },
  orderAmount: {
    alignItems: 'flex-end',
  },
  totalAmount: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.text,
  },
  tipAmount: {
    fontSize: Sizes.sm,
    color: Colors.accent,
    marginTop: 2,
  },
  orderInfo: {
    gap: Sizes.sm,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Sizes.xs,
  },
  address: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateTime: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
  },
  rating: {
    flexDirection: 'row',
    gap: 2,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: Sizes.lg,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Sizes.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.md,
  },
  modalTitle: {
    fontSize: Sizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalOrderNumber: {
    fontSize: Sizes.xl,
    fontWeight: 'bold',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: Sizes.sm,
  },
  modalCustomer: {
    fontSize: Sizes.body,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Sizes.xs,
  },
  modalAddress: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Sizes.lg,
  },
  modalItems: {
    marginBottom: Sizes.lg,
  },
  modalItemsTitle: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  modalItem: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
  },
  modalTotals: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Sizes.md,
  },
  modalTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Sizes.sm,
  },
  modalTotalLabel: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
  },
  modalTotalValue: {
    fontSize: Sizes.sm,
    color: Colors.text,
    fontWeight: '500',
  },
  finalTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Sizes.sm,
    marginTop: Sizes.sm,
  },
  modalFinalLabel: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  modalFinalValue: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.primary,
  },

  // Perfil del delivery
  profileHeader: {
    alignItems: 'center',
    marginBottom: Sizes.xl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Sizes.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.cardBackground,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  profileName: {
    fontSize: Sizes.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  profileEmail: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
  },
  profilePhone: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  
  // Secciones
  sectionTitle: {
    fontSize: Sizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
  },
  
  // Ganancias
  earningsSection: {
    marginBottom: Sizes.xl,
  },
  earningsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.sm,
  },
  earningCard: {
    backgroundColor: Colors.cardBackground,
    padding: Sizes.md,
    borderRadius: 12,
    flex: 1,
    alignItems: 'center',
  },
  earningAmount: {
    fontSize: Sizes.lg,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  earningLabel: {
    fontSize: Sizes.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  
  // Estadísticas
  statsSection: {
    marginBottom: Sizes.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.sm,
  },
  statItem: {
    backgroundColor: Colors.cardBackground,
    padding: Sizes.md,
    borderRadius: 12,
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Sizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  
  // Opciones
  optionsSection: {
    marginBottom: Sizes.xl,
  },
  profileOption: {
    backgroundColor: Colors.cardBackground,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Sizes.md,
    borderRadius: 12,
    marginBottom: Sizes.sm,
  },
  profileOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Sizes.md,
  },
  profileOptionText: {
    fontSize: Sizes.body,
    color: Colors.text,
  },
  
  // Cerrar sesión
  logoutSection: {
    marginBottom: Sizes.xl,
  },
  logoutButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#e74c3c',
  },
  logoutButtonText: {
    color: '#e74c3c',
  },
});
