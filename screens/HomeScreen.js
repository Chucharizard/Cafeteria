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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../services/AuthContext';
import { useCart } from '../services/CartContext';
import ProductCard from '../components/ProductCard';
import { Colors, Sizes } from '../constants/Theme';
import { mockProducts, mockOffers, categories } from '../constants/MockData';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState(mockProducts);
  const [offers, setOffers] = useState(mockOffers);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    // Load user favorites
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    // In a real app, this would come from the user's profile
    setFavorites(user?.favorites || []);
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  const handleProductPress = (product) => {
    // Mostrar detalles del producto en un modal o alert por ahora
    Alert.alert(
      product.name,
      `${product.description}\n\nPrecio: Bs ${product.price.toFixed(2)}\nCalificación: ${product.rating}/5`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Agregar al Carrito', onPress: () => handleAddToCart(product) }
      ]
    );
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    Alert.alert(
      '¡Agregado!', 
      `${product.name} agregado al carrito`,
      [{ text: 'OK' }]
    );
  };

  const handleToggleFavorite = (productId) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        selectedCategory === item.id && styles.categoryButtonActive
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Ionicons
        name={item.icon}
        size={20}
        color={selectedCategory === item.id ? Colors.surface : Colors.primary}
      />
      <Text style={[
        styles.categoryButtonText,
        selectedCategory === item.id && styles.categoryButtonTextActive
      ]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderOfferItem = ({ item }) => (
    <TouchableOpacity style={styles.offerCard}>
      <LinearGradient
        colors={Colors.accentGradient}
        style={styles.offerGradient}
      >
        <View style={styles.offerContent}>
          <Text style={styles.offerTitle}>{item.title}</Text>
          <Text style={styles.offerDescription}>{item.description}</Text>
          <Text style={styles.offerValid}>Válido hasta: {item.validUntil}</Text>
        </View>
        <View style={styles.offerBadge}>
          <Text style={styles.offerDiscountText}>{item.discount}%</Text>
          <Text style={styles.offerDiscountLabel}>OFF</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderProductItem = ({ item }) => (
    <ProductCard
      product={item}
      onPress={() => handleProductPress(item)}
      onAddToCart={() => handleAddToCart(item)}
      onToggleFavorite={() => handleToggleFavorite(item.id)}
      isFavorite={favorites.includes(item.id)}
      style={styles.productCard}
    />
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <Text style={styles.greeting}>¡Hola,</Text>
                <Text style={styles.userName}>{user?.name || 'Usuario'}!</Text>
              </View>
              <TouchableOpacity 
                style={styles.notificationButton}
                onPress={() => Alert.alert('Notificaciones', 'No tienes notificaciones nuevas')}
              >
                <Ionicons name="notifications-outline" size={24} color={Colors.text} />
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>3</Text>
                </View>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.searchBar}
              onPress={() => Alert.alert('Búsqueda', 'Función de búsqueda próximamente')}
            >
              <Ionicons name="search" size={20} color={Colors.textSecondary} />
              <Text style={styles.searchPlaceholder}>Buscar productos...</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Menu')}
            >
              <LinearGradient
                colors={Colors.primaryGradient}
                style={styles.quickActionGradient}
              >
                <Ionicons name="restaurant" size={24} color={Colors.surface} />
              </LinearGradient>
              <Text style={styles.quickActionText}>Menú</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Reservations')}
            >
              <LinearGradient
                colors={Colors.accentGradient}
                style={styles.quickActionGradient}
              >
                <Ionicons name="calendar" size={24} color={Colors.surface} />
              </LinearGradient>
              <Text style={styles.quickActionText}>Reservas</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Orders')}
            >
              <LinearGradient
                colors={Colors.primaryGradient}
                style={styles.quickActionGradient}
              >
                <Ionicons name="receipt" size={24} color={Colors.surface} />
              </LinearGradient>
              <Text style={styles.quickActionText}>Pedidos</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => Alert.alert('Ofertas', 'Mira nuestras ofertas especiales más abajo')}
            >
              <LinearGradient
                colors={Colors.accentGradient}
                style={styles.quickActionGradient}
              >
                <Ionicons name="pricetag" size={24} color={Colors.surface} />
              </LinearGradient>
              <Text style={styles.quickActionText}>Ofertas</Text>
            </TouchableOpacity>
          </View>

          {/* Current Offers */}
          {offers.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Ofertas Especiales</Text>
                <TouchableOpacity onPress={() => Alert.alert('Ofertas', 'Todas nuestras ofertas especiales')}>
                  <Text style={styles.sectionLink}>Ver todas</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={offers}
                renderItem={renderOfferItem}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.offersContainer}
              />
            </View>
          )}

          {/* Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categorías</Text>
            <FlatList
              data={[{ id: 'all', name: 'Todos', icon: 'grid' }, ...categories]}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesContainer}
            />
          </View>

          {/* Featured Products */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Productos Destacados</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Menu')}>
                <Text style={styles.sectionLink}>Ver menú completo</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={filteredProducts.slice(0, 6)}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id.toString()}
              numColumns={2}
              scrollEnabled={false}
              contentContainerStyle={styles.productsGrid}
              columnWrapperStyle={{ justifyContent: 'space-between' }}
            />
          </View>
        </ScrollView>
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
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.md,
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
  notificationButton: {
    position: 'relative',
    padding: Sizes.xs,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.error,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: Colors.surface,
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Sizes.borderRadius,
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchPlaceholder: {
    marginLeft: Sizes.sm,
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
  },
  quickActionButton: {
    alignItems: 'center',
  },
  quickActionGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.xs,
  },
  quickActionText: {
    fontSize: Sizes.caption,
    color: Colors.text,
    fontWeight: '500',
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
  offersContainer: {
    paddingHorizontal: Sizes.lg,
  },
  offerCard: {
    marginRight: Sizes.md,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    width: 280,
  },
  offerGradient: {
    padding: Sizes.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerContent: {
    flex: 1,
  },
  offerTitle: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.surface,
    marginBottom: 4,
  },
  offerDescription: {
    fontSize: Sizes.body,
    color: Colors.surface,
    opacity: 0.9,
    marginBottom: 4,
  },
  offerValid: {
    fontSize: Sizes.caption,
    color: Colors.surface,
    opacity: 0.8,
  },
  offerBadge: {
    backgroundColor: Colors.surface,
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offerDiscountText: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  offerDiscountLabel: {
    fontSize: Sizes.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
  categoriesContainer: {
    paddingHorizontal: Sizes.lg,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
    marginRight: Sizes.sm,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  categoryButtonActive: {
    backgroundColor: Colors.primary,
  },
  categoryButtonText: {
    marginLeft: Sizes.xs,
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: Colors.surface,
  },
  productsGrid: {
    paddingHorizontal: Sizes.lg,
  },
  productCard: {
    flex: 1,
    marginHorizontal: Sizes.xs,
  },
});

export default HomeScreen;
