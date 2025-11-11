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
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../services/CartContext';
import { useOrders } from '../services/OrderContext';
import { useAuth } from '../services/AuthContext';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { Colors, Sizes } from '../constants/Theme';

const CartScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { createOrder } = useOrders();
  const {
    cartItems,
    updateQuantity: updateCartQuantity,
    removeFromCart,
    clearCart,
    getSubtotal,
    getDeliveryFee,
    getTax,
    getFinalTotal,
    getCartItemsCount
  } = useCart();
  
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'local'
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const updateQuantity = (itemId, newQuantity, customizations = []) => {
    updateCartQuantity(itemId, newQuantity, customizations);
  };

  const removeItem = (itemId, customizations = []) => {
    Alert.alert(
      'Eliminar producto',
      '¿Estás seguro que deseas eliminar este producto del carrito?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: () => {
            removeFromCart(itemId, customizations);
          }
        }
      ]
    );
  };

  const subtotal = getSubtotal();
  const deliveryFee = getDeliveryFee();
  const tax = getTax();
  const total = getFinalTotal();

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos antes de proceder al pago');
      return;
    }

    if (!user) {
      Alert.alert('Inicia sesión', 'Debes iniciar sesión para realizar un pedido');
      return;
    }

    setShowPaymentModal(true);
  };

  const processPayment = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
      return;
    }

    if (paymentMethod === 'delivery' && !deliveryAddress.trim()) {
      Alert.alert('Error', 'Por favor ingresa una dirección de entrega');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        userId: user.id,
        type: paymentMethod === 'delivery' ? 'delivery' : 'pickup',
        items: cartItems,
        subtotal: getSubtotal(),
        deliveryFee: paymentMethod === 'delivery' ? getDeliveryFee() : 0,
        tax: getTax(),
        total: paymentMethod === 'delivery' ? getFinalTotal() : getSubtotal() + getTax(),
        paymentMethod: paymentMethod === 'online' ? 'card' : 'cash',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: paymentMethod === 'delivery' ? deliveryAddress.trim() : null,
        specialInstructions: specialInstructions.trim(),
      };

      const result = await createOrder(orderData);
      
      if (result.success) {
        Alert.alert(
          'Pedido Confirmado',
          `Tu pedido #${result.order.id} ha sido confirmado. ${
            paymentMethod === 'delivery' 
              ? 'Será entregado en aproximadamente 30-45 minutos.' 
              : 'Estará listo para recoger en 15-20 minutos.'
          }`,
          [{
            text: 'Ver Pedido',
            onPress: () => {
              setShowPaymentModal(false);
              clearCart();
              navigation.navigate('Orders'); // Ir a ver los pedidos
            }
          }]
        );
      } else {
        Alert.alert('Error', result.error || 'No se pudo procesar el pedido');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un error al procesar el pedido');
    } finally {
      setLoading(false);
    }
  };

  const renderCartItem = (item) => (
    <View key={item.id} style={styles.cartItem}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.name}</Text>
        
        {item.customizations.length > 0 && (
          <Text style={styles.customizations}>
            {item.customizations.join(', ')}
          </Text>
        )}
        
        <Text style={styles.itemPrice}>Bs {item.price.toFixed(2)} c/u</Text>
      </View>
      
      <View style={styles.quantityControls}>        
        <TouchableOpacity 
          style={styles.quantityButton}
          onPress={() => updateQuantity(item.id, item.quantity - 1, item.customizations)}
        >
          <Ionicons name="remove" size={16} color={Colors.primary} />
        </TouchableOpacity>
        
        <Text style={styles.quantity}>{item.quantity}</Text>
        
        <TouchableOpacity 
          style={styles.quantityButton}
          onPress={() => updateQuantity(item.id, item.quantity + 1, item.customizations)}
        >
          <Ionicons name="add" size={16} color={Colors.primary} />
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={() => removeItem(item.id, item.customizations)}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient
      colors={Colors.backgroundGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Mi Carrito</Text>
            <Text style={styles.itemCount}>{getCartItemsCount()} productos</Text>
          </View>

          {/* Cart Items */}
          {cartItems.length > 0 ? (
            <View style={styles.cartItemsContainer}>
              {cartItems.map(renderCartItem)}
            </View>
          ) : (
            <View style={styles.emptyCart}>
              <Ionicons name="bag-outline" size={64} color={Colors.textSecondary} />
              <Text style={styles.emptyCartTitle}>Tu carrito está vacío</Text>
              <Text style={styles.emptyCartSubtitle}>
                Explora nuestro menú y agrega productos deliciosos
              </Text>
              <CustomButton
                title="Ver Menú"
                onPress={() => navigation.navigate('Menu')}
                style={styles.exploreButton}
              />
            </View>
          )}

          {/* Payment Method Selection */}
          {cartItems.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Método de Pago</Text>
              <View style={styles.paymentMethods}>
                <TouchableOpacity
                  style={[
                    styles.paymentMethod,
                    paymentMethod === 'online' && styles.paymentMethodActive
                  ]}
                  onPress={() => setPaymentMethod('online')}
                >
                  <Ionicons 
                    name="card" 
                    size={24} 
                    color={paymentMethod === 'online' ? Colors.surface : Colors.primary} 
                  />
                  <Text style={[
                    styles.paymentMethodText,
                    paymentMethod === 'online' && styles.paymentMethodTextActive
                  ]}>
                    Pago Online
                  </Text>
                  <Text style={[
                    styles.paymentMethodSubtext,
                    paymentMethod === 'online' && styles.paymentMethodSubtextActive
                  ]}>
                    Entrega a domicilio
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.paymentMethod,
                    paymentMethod === 'local' && styles.paymentMethodActive
                  ]}
                  onPress={() => setPaymentMethod('local')}
                >
                  <Ionicons 
                    name="storefront" 
                    size={24} 
                    color={paymentMethod === 'local' ? Colors.surface : Colors.primary} 
                  />
                  <Text style={[
                    styles.paymentMethodText,
                    paymentMethod === 'local' && styles.paymentMethodTextActive
                  ]}>
                    Pago en Local
                  </Text>
                  <Text style={[
                    styles.paymentMethodSubtext,
                    paymentMethod === 'local' && styles.paymentMethodSubtextActive
                  ]}>
                    Recoger en tienda
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Delivery Address */}
          {cartItems.length > 0 && paymentMethod === 'online' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Dirección de Entrega</Text>
              <CustomInput
                value={deliveryAddress}
                onChangeText={setDeliveryAddress}
                placeholder="Ingresa tu dirección completa"
                leftIcon={<Ionicons name="location" size={20} color={Colors.textSecondary} />}
                multiline
                numberOfLines={2}
              />
            </View>
          )}

          {/* Special Instructions */}
          {cartItems.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Instrucciones Especiales</Text>
              <CustomInput
                value={specialInstructions}
                onChangeText={setSpecialInstructions}
                placeholder="Ej: Sin azúcar, extra caliente, etc."
                leftIcon={<Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />}
                multiline
                numberOfLines={2}
              />
            </View>
          )}

          {/* Order Summary */}
          {cartItems.length > 0 && (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Resumen del Pedido</Text>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal:</Text>
                <Text style={styles.summaryValue}>Bs {subtotal.toFixed(2)}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Envío:</Text>
                <Text style={styles.summaryValue}>
                  {deliveryFee === 0 ? 'GRATIS' : `Bs ${deliveryFee.toFixed(2)}`}
                </Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Impuestos:</Text>
                <Text style={styles.summaryValue}>Bs {tax.toFixed(2)}</Text>
              </View>
              
              <View style={styles.summaryDivider} />
              
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>Bs {total.toFixed(2)}</Text>
              </View>
              
              {deliveryFee > 0 && (
                <Text style={styles.freeShippingNote}>
                  Envío gratis en pedidos mayores a Bs 100.00
                </Text>
              )}
            </View>
          )}
        </ScrollView>

        {/* Checkout Button */}
        {cartItems.length > 0 && (
          <View style={styles.checkoutContainer}>
            <CustomButton
              title={`Proceder al Pago - Bs ${total.toFixed(2)}`}
              onPress={handleCheckout}
              style={styles.checkoutButton}
            />
          </View>
        )}

        {/* Payment Confirmation Modal */}
        <Modal
          visible={showPaymentModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPaymentModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <LinearGradient
                colors={Colors.accentGradient}
                style={styles.modalHeader}
              >
                <Ionicons name="card" size={40} color={Colors.surface} />
                <Text style={styles.modalTitle}>Confirmar Pago</Text>
              </LinearGradient>
              
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* Método de entrega/pago */}
                <View style={styles.paymentMethodSection}>
                  <Text style={styles.sectionTitle}>Método de entrega</Text>
                  
                  <TouchableOpacity
                    style={[
                      styles.paymentMethodOption,
                      paymentMethod === 'delivery' && styles.paymentMethodActive
                    ]}
                    onPress={() => setPaymentMethod('delivery')}
                  >
                    <Ionicons 
                      name="bicycle" 
                      size={24} 
                      color={paymentMethod === 'delivery' ? Colors.primary : Colors.textSecondary} 
                    />
                    <Text style={[
                      styles.paymentMethodText,
                      paymentMethod === 'delivery' && styles.paymentMethodTextActive
                    ]}>
                      Entrega a domicilio
                    </Text>
                    <Text style={styles.paymentMethodPrice}>
                      +Bs {getDeliveryFee().toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.paymentMethodOption,
                      paymentMethod === 'pickup' && styles.paymentMethodActive
                    ]}
                    onPress={() => setPaymentMethod('pickup')}
                  >
                    <Ionicons 
                      name="storefront" 
                      size={24} 
                      color={paymentMethod === 'pickup' ? Colors.primary : Colors.textSecondary} 
                    />
                    <Text style={[
                      styles.paymentMethodText,
                      paymentMethod === 'pickup' && styles.paymentMethodTextActive
                    ]}>
                      Recoger en tienda
                    </Text>
                    <Text style={styles.paymentMethodPrice}>Gratis</Text>
                  </TouchableOpacity>
                </View>

                {/* Información del cliente */}
                <View style={styles.customerInfoSection}>
                  <Text style={styles.sectionTitle}>Información de contacto</Text>
                  
                  <CustomInput
                    label="Nombre completo"
                    value={customerName}
                    onChangeText={setCustomerName}
                    placeholder="Tu nombre completo"
                    leftIcon={<Ionicons name="person" size={20} color={Colors.primary} />}
                  />
                  
                  <CustomInput
                    label="Teléfono"
                    value={customerPhone}
                    onChangeText={setCustomerPhone}
                    placeholder="Tu número de teléfono"
                    keyboardType="phone-pad"
                    leftIcon={<Ionicons name="call" size={20} color={Colors.primary} />}
                  />
                </View>

                {/* Dirección de entrega (solo si es delivery) */}
                {paymentMethod === 'delivery' && (
                  <View style={styles.deliverySection}>
                    <Text style={styles.sectionTitle}>Dirección de entrega</Text>
                    <CustomInput
                      label="Dirección completa"
                      value={deliveryAddress}
                      onChangeText={setDeliveryAddress}
                      placeholder="Calle, número, colonia, ciudad"
                      multiline
                      numberOfLines={3}
                      leftIcon={<Ionicons name="location" size={20} color={Colors.primary} />}
                    />
                  </View>
                )}

                {/* Instrucciones especiales */}
                <View style={styles.instructionsSection}>
                  <Text style={styles.sectionTitle}>Instrucciones especiales (opcional)</Text>
                  <CustomInput
                    label="Notas para el pedido"
                    value={specialInstructions}
                    onChangeText={setSpecialInstructions}
                    placeholder="Alergias, preferencias, etc."
                    multiline
                    numberOfLines={3}
                    leftIcon={<Ionicons name="chatbox" size={20} color={Colors.primary} />}
                  />
                </View>

                {/* Resumen del pedido */}
                <View style={styles.orderSummary}>
                  <Text style={styles.sectionTitle}>Resumen del pedido</Text>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal:</Text>
                    <Text style={styles.summaryValue}>Bs {getSubtotal().toFixed(2)}</Text>
                  </View>
                  {paymentMethod === 'delivery' && (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Envío:</Text>
                      <Text style={styles.summaryValue}>Bs {getDeliveryFee().toFixed(2)}</Text>
                    </View>
                  )}
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Impuestos:</Text>
                    <Text style={styles.summaryValue}>Bs {getTax().toFixed(2)}</Text>
                  </View>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Total:</Text>
                    <Text style={styles.totalValue}>
                      Bs {paymentMethod === 'delivery' ? getFinalTotal().toFixed(2) : (getSubtotal() + getTax()).toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalButtons}>
                  <CustomButton
                    title="Cancelar"
                    variant="outline"
                    onPress={() => setShowPaymentModal(false)}
                    style={styles.modalButton}
                  />
                  <CustomButton
                    title={loading ? "Procesando..." : "💳 Confirmar Pedido"}
                    onPress={processPayment}
                    disabled={loading}
                    style={styles.modalButton}
                  />
                </View>
              </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
  },
  title: {
    fontSize: Sizes.display,
    fontWeight: 'bold',
    color: Colors.text,
  },
  itemCount: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  cartItemsContainer: {
    paddingHorizontal: Sizes.lg,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    marginBottom: Sizes.md,
    alignItems: 'center',
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: Sizes.md,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  customizations: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Sizes.sm,
  },
  quantityButton: {
    backgroundColor: Colors.background,
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  quantity: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.text,
    marginHorizontal: Sizes.sm,
    minWidth: 20,
    textAlign: 'center',
  },
  removeButton: {
    padding: Sizes.xs,
  },
  emptyCart: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Sizes.xxl * 2,
    paddingHorizontal: Sizes.lg,
  },
  emptyCartTitle: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Sizes.lg,
    marginBottom: Sizes.xs,
  },
  emptyCartSubtitle: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Sizes.xl,
  },
  exploreButton: {
    paddingHorizontal: Sizes.xl,
  },
  section: {
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
  },
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: Sizes.md,
  },
  paymentMethod: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.primary + '30',
  },
  paymentMethodActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  paymentMethodText: {
    fontSize: Sizes.body,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Sizes.xs,
  },
  paymentMethodTextActive: {
    color: Colors.surface,
  },
  paymentMethodSubtext: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  paymentMethodSubtextActive: {
    color: Colors.surface,
    opacity: 0.9,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
  },
  summaryTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.xs,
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
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.background,
    marginVertical: Sizes.sm,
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
  freeShippingNote: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Sizes.sm,
    fontStyle: 'italic',
  },
  checkoutContainer: {
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
  },
  checkoutButton: {
    marginVertical: 0,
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
    width: '95%',
    maxWidth: 550,
    minHeight: 350, // 
  },
  
  modalHeader: {
    padding: Sizes.xl,
    paddingBottom: Sizes.lg,
    alignItems: 'center',
  },
  
  modalTitle: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.surface,
    marginTop: Sizes.md,
  },
  
  modalBody: {
    padding: Sizes.xl,
    paddingTop: Sizes.lg,
    paddingBottom: Sizes.xl,
  },
  
  modalText: {
    fontSize: Sizes.subtitle,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Sizes.md,
    fontWeight: '600',
    lineHeight: 24,
  },
  
  modalSubtext: {
    fontSize: Sizes.title,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Sizes.xl,
    lineHeight: 24,
  },
  
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.lg,
    paddingTop: Sizes.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '15',
  },
  
  modalButton: {
    flex: 1,
    minHeight: 56,
    marginHorizontal: -16,
  },
  
  // Estilos para las nuevas secciones del modal
  paymentMethodSection: {
    marginBottom: Sizes.lg,
  },
  
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
  },
  
  paymentMethodsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: Sizes.md,
  },
  
  paymentMethodButton: {
    flex: 1,
    minWidth: 100,
    paddingVertical: Sizes.md,
    paddingHorizontal: Sizes.lg,
    borderRadius: Sizes.borderRadius,
    borderWidth: 2,
    borderColor: Colors.primary + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  selectedPaymentMethod: {
    backgroundColor: Colors.primary + '20',
    borderColor: Colors.primary,
  },
  
  paymentMethodText: {
    fontSize: Sizes.title,
    color: Colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  customerInfoSection: {
    marginBottom: Sizes.lg,
  },
  
  inputGroup: {
    marginBottom: Sizes.md,
  },
  
  inputLabel: {
    fontSize: Sizes.title,
    color: Colors.text,
    marginBottom: Sizes.sm,
    fontWeight: '600',
  },
  
  modalInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    borderRadius: Sizes.borderRadius,
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    fontSize: Sizes.title,
    color: Colors.text,
  },
  
  inputRow: {
    flexDirection: 'row',
    gap: Sizes.md,
  },
  
  inputHalf: {
    flex: 1,
  },
  
  deliverySection: {
    marginBottom: Sizes.lg,
  },
  
  deliveryOptionsContainer: {
    flexDirection: 'row',
    gap: Sizes.md,
    marginBottom: Sizes.md,
  },
  
  deliveryOptionButton: {
    flex: 1,
    paddingVertical: Sizes.md,
    paddingHorizontal: Sizes.lg,
    borderRadius: Sizes.borderRadius,
    borderWidth: 2,
    borderColor: Colors.primary + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  selectedDeliveryOption: {
    backgroundColor: Colors.primary + '20',
    borderColor: Colors.primary,
  },
  
  deliveryOptionText: {
    fontSize: Sizes.title,
    color: Colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  deliveryInfoText: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Sizes.sm,
    fontStyle: 'italic',
  },
  
  orderSummarySection: {
    marginTop: Sizes.lg,
    paddingTop: Sizes.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '15',
  },
  
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  
  summaryLabel: {
    fontSize: Sizes.title,
    color: Colors.textSecondary,
  },
  
  summaryValue: {
    fontSize: Sizes.title,
    color: Colors.text,
    fontWeight: '600',
  },
  
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Sizes.md,
    paddingTop: Sizes.md,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '30',
  },
  
  totalLabel: {
    fontSize: Sizes.subtitle,
    color: Colors.text,
    fontWeight: 'bold',
  },
  
  totalValue: {
    fontSize: Sizes.subtitle,
    color: Colors.primary,
    fontWeight: 'bold',
  },
});

export default CartScreen;
