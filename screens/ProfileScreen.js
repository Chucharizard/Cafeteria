import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Share,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../services/AuthContext';
import { useCart } from '../services/CartContext';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { Colors, Sizes } from '../constants/Theme';

const ProfileScreen = ({ navigation }) => {
  const { user, userType, logout, updateUser } = useAuth();
  const { getCartItemsCount } = useCart();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editedUser, setEditedUser] = useState(user || {});
  
  // Datos simulados para actividad del usuario
  const activityLog = [
    { 
      id: 1, 
      type: userType === 'delivery' ? 'delivery' : 'order', 
      description: userType === 'delivery' ? 'Entrega completada - Pedido #DEL001' : 'Pedido de Cappuccino entregado', 
      date: '2025-06-17', 
      icon: userType === 'delivery' ? 'bicycle' : 'bag',
      amount: userType === 'delivery' ? 'Bs 110.00' : 'Bs 85.00'
    },
    { 
      id: 2, 
      type: userType === 'delivery' ? 'delivery' : 'reservation', 
      description: userType === 'delivery' ? 'Entrega completada - Pedido #DEL002' : 'Reserva mesa 3 confirmada', 
      date: '2025-06-16', 
      icon: userType === 'delivery' ? 'bicycle' : 'calendar',
      amount: userType === 'delivery' ? 'Bs 60.00' : null
    },
    { 
      id: 3, 
      type: 'review', 
      description: userType === 'delivery' ? 'Calificación recibida: 5 estrellas' : 'Reseña dejada para Espresso', 
      date: '2025-06-15', 
      icon: 'star',
      amount: null
    },
    { 
      id: 4, 
      type: 'login', 
      description: 'Inicio de sesión', 
      date: '2025-06-15', 
      icon: 'log-in',
      amount: null
    },
  ];

  // Estadísticas simuladas
  const stats = userType === 'delivery' ? {
    totalDeliveries: 47,
    totalEarnings: 856.50,
    averageRating: 4.8,
    todayDeliveries: 3
  } : {
    totalOrders: 23,
    totalSpent: 445.80,
    favoriteProducts: 8,
    loyaltyPoints: 120
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Cerrar Sesión', 
          style: 'destructive',
          onPress: logout 
        }
      ]
    );
  };

  const handleEditProfile = () => {
    setEditedUser(user);
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    const result = await updateUser(editedUser);
    if (result.success) {
      setEditModalVisible(false);
      Alert.alert('Éxito', 'Perfil actualizado correctamente');
    } else {
      Alert.alert('Error', 'No se pudo actualizar el perfil');
    }
  };

  const handleInviteFriends = async () => {
    try {
      const result = await Share.share({
        message: userType === 'delivery' 
          ? '¡Únete a nuestro equipo de delivery! Gana dinero entregando los mejores cafés de la ciudad 🚴‍♂️☕\n\n(La app estará disponible pronto)'
          : '¡Hola! Te invito a descargar nuestra increíble app de cafetería. ¡Tenemos los mejores cafés y un servicio excepcional! 🍵☕\n\n(La app estará disponible pronto en las tiendas)',
        title: userType === 'delivery' ? 'Únete a nuestro equipo' : 'Invita a tus amigos a nuestra cafetería',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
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
    <LinearGradient
      colors={Colors.backgroundGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Header with Profile Info */}
          <View style={styles.header}>
            <LinearGradient
              colors={Colors.primaryGradient}
              style={styles.profileImageContainer}
            >
              {user?.profileImage ? (
                <Image 
                  source={{ uri: user.profileImage }} 
                  style={styles.profileImage} 
                />
              ) : (
                <Ionicons 
                  name={userType === 'delivery' ? 'bicycle' : 'person'} 
                  size={40} 
                  color={Colors.surface} 
                />
              )}
            </LinearGradient>
            
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name || 'Usuario'}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
              <View style={styles.userTypeChip}>
                <Ionicons 
                  name={userType === 'delivery' ? 'bicycle' : 'person-circle'} 
                  size={16} 
                  color={Colors.surface} 
                />
                <Text style={styles.userTypeText}>
                  {userType === 'delivery' ? 'Delivery' : 'Cliente'}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.editButton}
              onPress={handleEditProfile}
            >
              <Ionicons name="pencil" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            {userType === 'delivery' ? (
              <>
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={Colors.accentGradient}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="bicycle" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stats.totalDeliveries}</Text>
                  <Text style={styles.statLabel}>Entregas</Text>
                </View>
                
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={Colors.primaryGradient}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="cash" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>${stats.totalEarnings}</Text>
                  <Text style={styles.statLabel}>Ganado</Text>
                </View>
                
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#FFD700', '#FFA500']}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="star" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stats.averageRating}</Text>
                  <Text style={styles.statLabel}>Rating</Text>
                </View>
                
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#32CD32', '#228B22']}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="today" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stats.todayDeliveries}</Text>
                  <Text style={styles.statLabel}>Hoy</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={Colors.primaryGradient}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="bag" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stats.totalOrders}</Text>
                  <Text style={styles.statLabel}>Pedidos</Text>
                </View>
                
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={Colors.accentGradient}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="cash" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>${stats.totalSpent}</Text>
                  <Text style={styles.statLabel}>Gastado</Text>
                </View>
                
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#FF69B4', '#FF1493']}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="heart" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stats.favoriteProducts}</Text>
                  <Text style={styles.statLabel}>Favoritos</Text>
                </View>
                
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#9370DB', '#8A2BE2']}
                    style={styles.statIconContainer}
                  >
                    <Ionicons name="diamond" size={24} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stats.loyaltyPoints}</Text>
                  <Text style={styles.statLabel}>Puntos</Text>
                </View>
              </>
            )}
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.actionButton} onPress={handleInviteFriends}>
                <LinearGradient
                  colors={Colors.accentGradient}
                  style={styles.actionIcon}
                >
                  <Ionicons name="share-social" size={20} color={Colors.surface} />
                </LinearGradient>
                <Text style={styles.actionLabel}>
                  {userType === 'delivery' ? 'Invitar Repartidores' : 'Invitar Amigos'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate(userType === 'delivery' ? 'DeliveryOrders' : 'Menu')}
              >
                <LinearGradient
                  colors={Colors.primaryGradient}
                  style={styles.actionIcon}
                >
                  <Ionicons 
                    name={userType === 'delivery' ? 'list' : 'restaurant'} 
                    size={20} 
                    color={Colors.surface} 
                  />
                </LinearGradient>
                <Text style={styles.actionLabel}>
                  {userType === 'delivery' ? 'Ver Historial' : 'Ver Menú'}
                </Text>
              </TouchableOpacity>

              {userType !== 'delivery' && (
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => navigation.navigate('Cart')}
                >
                  <LinearGradient
                    colors={['#FF6347', '#FF4500']}
                    style={styles.actionIcon}
                  >
                    <Ionicons name="bag" size={20} color={Colors.surface} />
                  </LinearGradient>
                  <Text style={styles.actionLabel}>
                    Carrito ({getCartItemsCount()})
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.actionButton}>
                <LinearGradient
                  colors={['#4CAF50', '#45a049']}
                  style={styles.actionIcon}
                >
                  <Ionicons name="help-circle" size={20} color={Colors.surface} />
                </LinearGradient>
                <Text style={styles.actionLabel}>Ayuda</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Activity Log */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actividad Reciente</Text>
            {activityLog.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons 
                    name={activity.icon} 
                    size={20} 
                    color={Colors.primary} 
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityDescription}>
                    {activity.description}
                  </Text>
                  <Text style={styles.activityDate}>{activity.date}</Text>
                </View>
                {activity.amount && (
                  <Text style={styles.activityAmount}>{activity.amount}</Text>
                )}
              </View>
            ))}
          </View>

          <ProfileOption
            icon="receipt-outline"
            title="Mis Pedidos"
            onPress={() => navigation.navigate('Orders')}
          />
          
          <ProfileOption
            icon="bag-outline"
            title="Mi Carrito"
            onPress={() => navigation.navigate('Cart')}
          />

          {/* Logout Button */}
          <View style={styles.logoutContainer}>
            <CustomButton
              title="Cerrar Sesión"
              onPress={handleLogout}
              variant="outline"
              style={styles.logoutButton}
            />
          </View>
        </ScrollView>

        {/* Edit Profile Modal */}
        <Modal
          visible={editModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setEditModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <LinearGradient
                colors={Colors.primaryGradient}
                style={styles.modalHeader}
              >
                <Ionicons name="person-circle" size={40} color={Colors.surface} />
                <Text style={styles.modalTitle}>Editar Perfil</Text>
              </LinearGradient>
              
              <View style={styles.modalBody}>
                <CustomInput
                  label="Nombre"
                  value={editedUser.name || ''}
                  onChangeText={(text) => setEditedUser({...editedUser, name: text})}
                  placeholder="Tu nombre completo"
                  leftIcon={<Ionicons name="person" size={20} color={Colors.textSecondary} />}
                />

                <CustomInput
                  label="Teléfono"
                  value={editedUser.phone || ''}
                  onChangeText={(text) => setEditedUser({...editedUser, phone: text})}
                  placeholder="Tu número de teléfono"
                  keyboardType="phone-pad"
                  leftIcon={<Ionicons name="call" size={20} color={Colors.textSecondary} />}
                />

                <CustomInput
                  label="Dirección"
                  value={editedUser.address || ''}
                  onChangeText={(text) => setEditedUser({...editedUser, address: text})}
                  placeholder="Tu dirección"
                  multiline
                  numberOfLines={2}
                  leftIcon={<Ionicons name="location" size={20} color={Colors.textSecondary} />}
                />

                <View style={styles.modalButtons}>
                  <CustomButton
                    title="Cancelar"
                    variant="outline"
                    onPress={() => setEditModalVisible(false)}
                    style={styles.modalButton}
                  />
                  <CustomButton
                    title="Guardar"
                    onPress={handleSaveProfile}
                    style={styles.modalButton}
                  />
                </View>
              </View>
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.lg,
    backgroundColor: Colors.surface,
    marginBottom: Sizes.md,
  },
  profileImageContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Sizes.md,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
  },
  userTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Sizes.sm,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  userTypeText: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    fontWeight: '600',
    marginLeft: 4,
  },
  editButton: {
    padding: Sizes.xs,
    backgroundColor: Colors.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    gap: Sizes.sm,
  },
  statCard: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    alignItems: 'center',
    width: '48%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  statNumber: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
  },
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Sizes.sm,
  },
  actionButton: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    alignItems: 'center',
    width: '48%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.xs,
  },
  actionLabel: {
    fontSize: Sizes.body,
    color: Colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    marginBottom: Sizes.sm,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Sizes.md,
  },
  activityContent: {
    flex: 1,
  },
  activityDescription: {
    fontSize: Sizes.body,
    color: Colors.text,
    marginBottom: 4,
  },
  activityDate: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
  },
  activityAmount: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  logoutContainer: {
    paddingHorizontal: Sizes.lg,
    paddingBottom: Sizes.lg,
  },
  logoutButton: {
    borderColor: Colors.error,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    margin: Sizes.lg,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    maxWidth: 400,
    width: '90%',
  },
  modalHeader: {
    padding: Sizes.lg,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.surface,
    marginTop: Sizes.sm,
  },
  modalBody: {
    padding: Sizes.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.md,
    marginTop: Sizes.md,
  },
  modalButton: {
    flex: 1,
  },
  profileOption: {
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Sizes.md,
    borderRadius: Sizes.cardRadius,
    marginBottom: Sizes.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  profileOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileOptionText: {
    fontSize: Sizes.body,
    color: Colors.text,
    marginLeft: Sizes.md,
    fontWeight: '500',
  },
});

export default ProfileScreen;
