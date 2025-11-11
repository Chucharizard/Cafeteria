import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../services/AuthContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { Colors, Sizes } from '../constants/Theme';

const RegisterScreen = ({ navigation, route }) => {
  const { userType: initialUserType = 'user' } = route.params || {};
  
  const [userType, setUserType] = useState(initialUserType);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  });
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return false;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Error', 'Ingresa un correo electrónico válido');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address || 'No especificada',
      };

      const result = await register(userData, userType);
      if (result.success) {
        Alert.alert(
          'Registro exitoso',
          '¡Tu cuenta ha sido creada exitosamente!',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', result.error || 'Error al crear la cuenta');
      }
    } catch (error) {
      Alert.alert('Error', 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <LinearGradient
      colors={Colors.backgroundGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={24} color={Colors.text} />
              </TouchableOpacity>
              
              <View style={styles.logoContainer}>
                <LinearGradient
                  colors={Colors.primaryGradient}
                  style={styles.logoBackground}
                >
                  <Ionicons name="cafe" size={32} color={Colors.surface} />
                </LinearGradient>
              </View>
              <Text style={styles.title}>Crear Cuenta</Text>
              <Text style={styles.subtitle}>
                {userType === 'delivery' ? 'Únete como repartidor' : 'Únete a nuestra cafetería'}
              </Text>
            </View>

            {/* User Type Selector */}
            <View style={styles.userTypeContainer}>
              <Text style={styles.userTypeLabel}>Tipo de cuenta:</Text>
              <View style={styles.userTypeButtons}>
                <TouchableOpacity
                  style={[
                    styles.userTypeButton,
                    userType === 'user' && styles.userTypeButtonActive
                  ]}
                  onPress={() => setUserType('user')}
                >
                  <Ionicons 
                    name="person" 
                    size={20} 
                    color={userType === 'user' ? Colors.surface : Colors.primary} 
                  />
                  <Text style={[
                    styles.userTypeButtonText,
                    userType === 'user' && styles.userTypeButtonTextActive
                  ]}>
                    Cliente
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.userTypeButton,
                    userType === 'delivery' && styles.userTypeButtonActive
                  ]}
                  onPress={() => setUserType('delivery')}
                >
                  <Ionicons 
                    name="bicycle" 
                    size={20} 
                    color={userType === 'delivery' ? Colors.surface : Colors.primary} 
                  />
                  <Text style={[
                    styles.userTypeButtonText,
                    userType === 'delivery' && styles.userTypeButtonTextActive
                  ]}>
                    Delivery
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Registration Form */}
            <View style={styles.form}>
              <CustomInput
                label="Nombre completo *"
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="Ingresa tu nombre completo"
                leftIcon={<Ionicons name="person-outline" size={20} color={Colors.textSecondary} />}
              />

              <CustomInput
                label="Correo electrónico *"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                placeholder="Ingresa tu correo"
                keyboardType="email-address"
                leftIcon={<Ionicons name="mail-outline" size={20} color={Colors.textSecondary} />}
              />

              <CustomInput
                label="Teléfono *"
                value={formData.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
                placeholder="Ingresa tu número de teléfono"
                keyboardType="phone-pad"
                leftIcon={<Ionicons name="call-outline" size={20} color={Colors.textSecondary} />}
              />

              <CustomInput
                label="Dirección"
                value={formData.address}
                onChangeText={(value) => handleInputChange('address', value)}
                placeholder="Ingresa tu dirección"
                multiline
                numberOfLines={2}
                leftIcon={<Ionicons name="location-outline" size={20} color={Colors.textSecondary} />}
              />

              <CustomInput
                label="Contraseña *"
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
                leftIcon={<Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} />}
              />

              <CustomInput
                label="Confirmar contraseña *"
                value={formData.confirmPassword}
                onChangeText={(value) => handleInputChange('confirmPassword', value)}
                placeholder="Confirma tu contraseña"
                secureTextEntry
                leftIcon={<Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} />}
              />

              <Text style={styles.requiredText}>* Campos obligatorios</Text>

              <CustomButton
                title="Crear Cuenta"
                onPress={handleRegister}
                disabled={loading}
                style={styles.registerButton}
              />
            </View>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>
              <TouchableOpacity onPress={handleLogin}>
                <Text style={styles.loginLink}>Inicia sesión aquí</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Sizes.lg,
  },
  header: {
    alignItems: 'center',
    marginTop: Sizes.md,
    marginBottom: Sizes.lg,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: Sizes.sm,
  },
  logoContainer: {
    marginBottom: Sizes.md,
  },
  logoBackground: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: Sizes.display,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Sizes.title,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  userTypeContainer: {
    marginBottom: Sizes.lg,
  },
  userTypeLabel: {
    fontSize: Sizes.title,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Sizes.sm,
    textAlign: 'center',
  },
  userTypeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.md,
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: 'transparent',
  },
  userTypeButtonActive: {
    backgroundColor: Colors.primary,
  },
  userTypeButtonText: {
    marginLeft: Sizes.xs,
    fontSize: Sizes.body,
    fontWeight: '600',
    color: Colors.primary,
  },
  userTypeButtonTextActive: {
    color: Colors.surface,
  },
  form: {
    marginBottom: Sizes.lg,
  },
  requiredText: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginBottom: Sizes.md,
    textAlign: 'center',
  },
  registerButton: {
    marginTop: Sizes.sm,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.lg,
  },
  loginText: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '600',
  },
});

export default RegisterScreen;
