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

const LoginScreen = ({ navigation }) => {
  const [userType, setUserType] = useState('user'); // 'user' or 'delivery'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const result = await login(email, password, userType);
      if (result.success) {
        // Navigation will be handled by AuthContext
      } else {
        Alert.alert('Error', result.error || 'Error al iniciar sesión');
      }
    } catch (error) {
      Alert.alert('Error', 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    navigation.navigate('Register', { userType });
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
              <View style={styles.logoContainer}>
                <LinearGradient
                  colors={Colors.primaryGradient}
                  style={styles.logoBackground}
                >
                  <Ionicons name="cafe" size={40} color={Colors.surface} />
                </LinearGradient>
              </View>
              <Text style={styles.title}>Cafetería Atipex</Text>
              <Text style={styles.subtitle}>¡Bienvenido de vuelta!</Text>
            </View>

            {/* User Type Selector */}
            <View style={styles.userTypeContainer}>
              <Text style={styles.userTypeLabel}>Tipo de usuario:</Text>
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

            {/* Login Form */}
            <View style={styles.form}>
              <CustomInput
                label="Correo electrónico"
                value={email}
                onChangeText={setEmail}
                placeholder="Ingresa tu correo"
                keyboardType="email-address"
                leftIcon={<Ionicons name="mail" size={20} color={Colors.textSecondary} />}
              />

              <CustomInput
                label="Contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="Ingresa tu contraseña"
                secureTextEntry
                leftIcon={<Ionicons name="lock-closed" size={20} color={Colors.textSecondary} />}
              />

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>

              <CustomButton
                title="Iniciar Sesión"
                onPress={handleLogin}
                disabled={loading}
                style={styles.loginButton}
              />
            </View>

            {/* Register Link */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>¿No tienes cuenta? </Text>
              <TouchableOpacity onPress={handleRegister}>
                <Text style={styles.registerLink}>Regístrate aquí</Text>
              </TouchableOpacity>
            </View>

            {/* Quick Login for Demo */}
            <View style={styles.demoContainer}>
              <Text style={styles.demoTitle}>Demo rápido:</Text>
              <View style={styles.demoButtons}>
                <CustomButton
                  title="Cliente Demo"
                  onPress={() => {
                    setEmail('cliente@demo.com');
                    setPassword('123456');
                    setUserType('user');
                  }}
                  variant="outline"
                  size="small"
                  style={styles.demoButton}
                />
                <CustomButton
                  title="Delivery Demo"
                  onPress={() => {
                    setEmail('delivery@demo.com');
                    setPassword('123456');
                    setUserType('delivery');
                  }}
                  variant="outline"
                  size="small"
                  style={styles.demoButton}
                />
              </View>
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
    marginTop: Sizes.xxl,
    marginBottom: Sizes.xl,
  },
  logoContainer: {
    marginBottom: Sizes.md,
  },
  logoBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: Sizes.hero,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Sizes.subtitle,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  userTypeContainer: {
    marginBottom: Sizes.xl,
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
    paddingVertical: Sizes.md,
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
    fontSize: Sizes.title,
    fontWeight: '600',
    color: Colors.primary,
  },
  userTypeButtonTextActive: {
    color: Colors.surface,
  },
  form: {
    marginBottom: Sizes.xl,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: Sizes.lg,
  },
  forgotPasswordText: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '500',
  },
  loginButton: {
    marginTop: Sizes.sm,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.xl,
  },
  registerText: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
  },
  registerLink: {
    fontSize: Sizes.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  demoContainer: {
    backgroundColor: Colors.surface,
    padding: Sizes.md,
    borderRadius: Sizes.cardRadius,
    marginBottom: Sizes.lg,
  },
  demoTitle: {
    fontSize: Sizes.title,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Sizes.sm,
  },
  demoButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.sm,
  },
  demoButton: {
    flex: 1,
  },
});

export default LoginScreen;
