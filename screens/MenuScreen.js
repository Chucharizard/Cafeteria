import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import CustomInput from '../components/CustomInput';
import { useCart } from '../services/CartContext';
import { Colors, Sizes } from '../constants/Theme';
import { mockProducts, categories } from '../constants/MockData';

const MenuScreen = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const { addToCart, getCartItemsCount } = useCart();

  const filteredProducts = mockProducts.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleProductPress = (product) => {
    // Mostrar detalles del producto en un modal o alert por ahora
    Alert.alert(
      product.name,
      `${product.description}\n\nPrecio: Bs ${product.price.toFixed(2)}\nCalificación: ${product.rating}/5\n\nIngredientes: ${product.ingredients?.join(', ') || 'No especificados'}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Agregar al Carrito', onPress: () => handleAddToCart(product) }
      ]
    );
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    Alert.alert(
      '¡Agregado al carrito!',
      `${product.name} ha sido agregado al carrito`,
      [{ text: 'OK' }],
      { duration: 2000 }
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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Nuestro Menú</Text>
          <TouchableOpacity 
            style={styles.cartButton}
            onPress={() => navigation.navigate('Cart')}
          >            
          <Ionicons name="bag-outline" size={24} color={Colors.text} />
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{getCartItemsCount()}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <CustomInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar productos..."
            leftIcon={<Ionicons name="search" size={20} color={Colors.textSecondary} />}
            style={styles.searchInput}
          />
        </View>

        {/* Categories */}
        <View style={styles.categoriesSection}>
          <FlatList
            data={[{ id: 'all', name: 'Todos', icon: 'grid' }, ...categories]}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          />
        </View>

        {/* Products */}
        <View style={styles.productsSection}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsText}>{filteredProducts.length}productos encontrados</Text>
            <TouchableOpacity style={styles.filterButton}>
              <Ionicons name="filter" size={20} color={Colors.primary} />
              <Text style={styles.filterText}>Filtros</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={filteredProducts}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.productsContainer}
          />
        </View>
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
  cartButton: {
    position: 'relative',
    padding: Sizes.xs,
  },
  cartBadge: {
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
  cartBadgeText: {
    color: Colors.surface,
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.md,
  },
  searchInput: {
    marginBottom: 0,
  },
  categoriesSection: {
    marginBottom: Sizes.md,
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
  productsSection: {
    flex: 1,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.md,
  },
  resultsText: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Sizes.sm,
    paddingVertical: Sizes.xs,
    borderRadius: Sizes.borderRadius,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  filterText: {
    marginLeft: 4,
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '500',
  },
  productsContainer: {
    paddingHorizontal: Sizes.lg,
    paddingBottom: Sizes.xxl,
  },
  productCard: {
    flex: 1,
    marginHorizontal: Sizes.xs,
    marginBottom: Sizes.md,
  },
});

export default MenuScreen;
