import React from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Sizes } from '../constants/Theme';

const ProductCard = ({ 
  product, 
  onPress, 
  onAddToCart, 
  onToggleFavorite,
  isFavorite = false,
  style = {} 
}) => {
  const { name, description, price, image, rating, isOffer, offerPrice } = product;

  return (
    <TouchableOpacity style={[styles.container, style]} onPress={onPress}>
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: image }} style={styles.image} />
          
          {isOffer && (
            <View style={styles.offerBadge}>
              <Text style={styles.offerText}>OFERTA</Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={onToggleFavorite}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={isFavorite ? Colors.error : Colors.surface}
            />
          </TouchableOpacity>
        </View>
        
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            <Text style={styles.description} numberOfLines={2}>{description}</Text>
            
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color={Colors.accent} />
              <Text style={styles.rating}>{rating}</Text>
            </View>
            
            <View style={styles.footer}>
              <View style={styles.priceContainer}>
                {isOffer && (
                  <Text style={styles.originalPrice}>Bs {price.toFixed(2)}</Text>
                )}
                <Text style={styles.price}>
                  Bs {isOffer ? offerPrice.toFixed(2) : price.toFixed(2)}
                </Text>
              </View>
              
              <TouchableOpacity 
                style={styles.addButton}
                onPress={onAddToCart}
              >
                <Ionicons name="add" size={20} color={Colors.surface} />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Sizes.md,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    height: 250,
  },
  imageContainer: {
    position: 'relative',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  offerBadge: {
    position: 'absolute',
    top: Sizes.sm,
    left: Sizes.sm,
    backgroundColor: Colors.error,
    paddingHorizontal: Sizes.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  offerText: {
    color: Colors.surface,
    fontSize: Sizes.caption,
    fontWeight: 'bold',
  },
  favoriteButton: {
    position: 'absolute',
    top: Sizes.sm,
    right: Sizes.sm,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
  },
  content: {
    padding: Sizes.md,
  },
  name: {
    fontSize: Sizes.title,
    fontWeight: 'bold',
    color: Colors.surface,
    marginBottom: 4,
  },
  description: {
    fontSize: Sizes.body,
    color: Colors.surface,
    opacity: 0.9,
    marginBottom: Sizes.xs,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  rating: {
    color: Colors.surface,
    fontSize: Sizes.body,
    marginLeft: 4,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  originalPrice: {
    fontSize: Sizes.body,
    color: Colors.surface,
    textDecorationLine: 'line-through',
    opacity: 0.7,
    marginRight: Sizes.xs,
  },
  price: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.accent,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProductCard;
