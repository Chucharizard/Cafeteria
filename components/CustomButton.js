import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Sizes } from '../constants/Theme';

const CustomButton = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  size = 'medium',
  disabled = false,
  icon = null,
  style = {},
  textStyle = {}
}) => {
  const getButtonStyle = () => {
    const baseStyle = {
      borderRadius: Sizes.borderRadius,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      overflow: 'hidden',
    };

    const sizeStyles = {
      small: { 
        height: 44, 
        paddingHorizontal: 20,
        minWidth: 100,
      },
      medium: { 
        height: 52, 
        paddingHorizontal: 28,
        minWidth: 120,
      },
      large: { 
        height: 60, 
        paddingHorizontal: 36,
        minWidth: 140,
      },
    };

    return [baseStyle, sizeStyles[size]];
  };

  const getTextStyle = () => {
    const baseTextStyle = {
      fontWeight: 'bold',
      textAlign: 'center',
      flexShrink: 1, // Permite que el texto se ajuste
    };

    const sizeTextStyles = {
      small: { fontSize: 14 },
      medium: { fontSize: 16 },
      large: { fontSize: 18 },
    };

    const variantTextStyles = {
      primary: { color: Colors.surface || '#FFFFFF' },
      secondary: { color: Colors.primary || '#8B4513' },
      outline: { color: Colors.primary || '#8B4513' },
    };

    return [baseTextStyle, sizeTextStyles[size], variantTextStyles[variant]];
  };

  const renderButton = () => {
    const buttonStyles = [getButtonStyle(), style];
    
    if (variant === 'primary') {
      return (
        <LinearGradient
          colors={disabled ? ['#ccc', '#999'] : (Colors.primaryGradient || ['#8B4513', '#A0522D'])}
          style={buttonStyles}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.content}>
            {icon && <View style={styles.iconContainer}>{icon}</View>}
            <Text style={[getTextStyle(), textStyle]} numberOfLines={1}>
              {title}
            </Text>
          </View>
        </LinearGradient>
      );
    }

    if (variant === 'secondary') {
      return (
        <LinearGradient
          colors={disabled ? ['#f5f5f5', '#e5e5e5'] : (Colors.accentGradient || ['#D2691E', '#F4A460'])}
          style={buttonStyles}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.content}>
            {icon && <View style={styles.iconContainer}>{icon}</View>}
            <Text style={[getTextStyle(), textStyle]} numberOfLines={1}>
              {title}
            </Text>
          </View>
        </LinearGradient>
      );
    }

    // Variant outline
    return (
      <View style={[
        buttonStyles, 
        styles.outline, 
        disabled && styles.disabled
      ]}>
        <View style={styles.content}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[getTextStyle(), textStyle]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <TouchableOpacity 
      onPress={onPress} 
      disabled={disabled} 
      activeOpacity={0.8}
      style={{ borderRadius: Sizes.borderRadius }}
    >
      {renderButton()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  outline: {
    borderWidth: 2,
    borderColor: Colors.primary || '#8B4513',
    backgroundColor: Colors.surface || '#FFFFFF',
  },
  disabled: {
    opacity: 0.5,
  },
  iconContainer: {
    marginRight: 8,
  },
});

export default CustomButton;