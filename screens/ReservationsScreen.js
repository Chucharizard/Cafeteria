import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useReservation } from '../services/ReservationContext';
import { useAuth } from '../services/AuthContext';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import TableCard from '../components/TableCard';
import { Colors, Sizes } from '../constants/Theme';
import { mockTables } from '../constants/MockData';

const ReservationsScreen = () => {
  const { user } = useAuth();
  const {
    makeReservation,
    cancelReservation,
    getActiveReservations,
    getPastReservations,
    getAvailableSlots,
  } = useReservation();

  const [activeTab, setActiveTab] = useState('active');
  const [activeReservations, setActiveReservations] = useState([]);
  const [pastReservations, setPastReservations] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Fechas disponibles (próximos 30 días)
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('es-ES', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        })
      });
    }
    return dates;
  };

  const availableDates = getAvailableDates();

  const loadReservations = async () => {
    if (user) {
      try {
        const active = await getActiveReservations(user.id);
        const past = await getPastReservations(user.id);
        setActiveReservations(active || []);
        setPastReservations(past || []);
      } catch (error) {
        console.error('Error loading reservations:', error);
        setActiveReservations([]);
        setPastReservations([]);
      }
    }
  };

  useEffect(() => {
    loadReservations();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReservations();
    setRefreshing(false);
  };

  const handleTableSelect = (table) => {
    setSelectedTable(table);
    setSelectedDate('');
    setSelectedTime('');
    setGuestCount('');
    setSpecialRequests('');
    setAvailableSlots([]);
  };

  const handleDateSelect = async (date) => {
    setSelectedDate(date);
    setSelectedTime('');
    
    if (selectedTable && date) {
      try {
        const slots = await getAvailableSlots(selectedTable.id, date);
        setAvailableSlots(slots || ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00']);
      } catch (error) {
        console.error('Error getting slots:', error);
        setAvailableSlots(['10:00', '12:00', '14:00', '16:00', '18:00', '20:00']);
      }
    }
  };

  const handleReservation = async () => {
    if (!selectedTable || !selectedDate || !selectedTime || !guestCount) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    const guests = parseInt(guestCount);
    if (guests > selectedTable.capacity) {
      Alert.alert(
        'Error',
        `Esta mesa tiene capacidad para ${selectedTable.capacity} personas máximo`
      );
      return;
    }

    try {
      const reservation = {
        tableId: selectedTable.id,
        date: selectedDate,
        time: selectedTime,
        guests: guests,
        specialRequests: specialRequests || '',
      };

      await makeReservation(reservation);
      
      Alert.alert(
        'Reserva Exitosa',
        `Tu reserva para ${guests} persona${guests > 1 ? 's' : ''} el ${new Date(selectedDate).toLocaleDateString('es-ES')} a las ${selectedTime} ha sido confirmada.`,
        [{ text: 'OK', onPress: () => {
          setModalVisible(false);
          loadReservations();
        }}]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo realizar la reserva');
    }
  };

  const handleCancelReservation = (reservationId) => {
    Alert.alert(
      'Cancelar Reserva',
      '¿Estás seguro de que deseas cancelar esta reserva?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelReservation(reservationId);
              loadReservations();
              Alert.alert('Reserva Cancelada', 'Tu reserva ha sido cancelada exitosamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo cancelar la reserva');
            }
          }
        }
      ]
    );
  };

  const renderReservationCard = (reservation) => {
    const table = mockTables.find(t => t.id === reservation.tableId);
    const reservationDate = new Date(reservation.date);
    const isActive = activeTab === 'active';
    
    return (
      <View key={reservation.id} style={styles.reservationCard}>
        <View style={styles.reservationHeader}>
          <View style={styles.reservationInfo}>
            <Text style={styles.reservationTitle}>
              Mesa {table?.number || 'N/A'} - {table?.location || 'Interior'}
            </Text>
            <Text style={styles.reservationDate}>
              {reservationDate.toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
            <Text style={styles.reservationTime}>
              Hora: {reservation.time} | {reservation.guests} persona{reservation.guests > 1 ? 's' : ''}
            </Text>
            {reservation.specialRequests && (
              <Text style={styles.specialRequests}>
                Solicitudes: {reservation.specialRequests}
              </Text>
            )}
          </View>
          
          <View style={[
            styles.statusBadge,
            isActive ? styles.activeBadge : styles.pastBadge
          ]}>
            <Text style={[
              styles.statusText,
              isActive ? styles.activeStatusText : styles.pastStatusText
            ]}>
              {isActive ? 'Activa' : 'Finalizada'}
            </Text>
          </View>
        </View>

        {isActive && (
          <View style={styles.reservationActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancelReservation(reservation.id)}
            >
              <Ionicons name="close-circle-outline" size={20} color={Colors.error} />
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <LinearGradient colors={Colors.backgroundGradient} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mis Reservas</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'active' && styles.activeTab]}
            onPress={() => setActiveTab('active')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'active' && styles.activeTabText
            ]}>
              Activas ({activeReservations.length})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.tab, activeTab === 'past' && styles.activeTab]}
            onPress={() => setActiveTab('past')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'past' && styles.activeTabText
            ]}>
              Historial ({pastReservations.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
            />
          }
        >
          {activeTab === 'active' ? (
            activeReservations.length > 0 ? (
              activeReservations.map(renderReservationCard)
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={64} color={Colors.textSecondary} />
                <Text style={styles.emptyTitle}>No tienes reservas activas</Text>
                <Text style={styles.emptySubtitle}>
                  Haz una nueva reserva para disfrutar en nuestro restaurante
                </Text>
                <CustomButton
                  title="Hacer Reserva"
                  onPress={() => setModalVisible(true)}
                  style={styles.emptyButton}
                />
              </View>
            )
          ) : (
            pastReservations.length > 0 ? (
              pastReservations.map(renderReservationCard)
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="time-outline" size={64} color={Colors.textSecondary} />
                <Text style={styles.emptyTitle}>Sin historial de reservas</Text>
                <Text style={styles.emptySubtitle}>
                  Aquí aparecerán tus reservas anteriores
                </Text>
              </View>
            )
          )}
        </ScrollView>

        {/* Modal para nueva reserva */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <LinearGradient
                  colors={Colors.primaryGradient}
                  style={styles.modalHeaderGradient}
                >
                  <Text style={styles.modalTitle}>Nueva Reserva</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Ionicons name="close" size={24} color={Colors.surface} />
                  </TouchableOpacity>
                </LinearGradient>
              </View>

              <ScrollView style={styles.modalBody}>
                {/* Selección de mesa */}
                <Text style={styles.sectionTitle}>Selecciona una mesa</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tablesContainer}>
                  {mockTables.map((table) => (
                    <TouchableOpacity
                      key={table.id}
                      onPress={() => handleTableSelect(table)}
                    >
                      <TableCard
                        table={{
                          ...table,
                          availableSlots: selectedTable?.id === table.id ? availableSlots : []
                        }}
                        selectedTime={selectedTime}
                        onSelectTime={setSelectedTime}
                        style={[
                          styles.tableCardModal,
                          selectedTable?.id === table.id && styles.selectedTableCard
                        ]}
                      />
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {selectedTable && (
                  <>
                    {/* Selección de fecha */}
                    <Text style={styles.sectionTitle}>Selecciona una fecha</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesContainer}>
                      {availableDates.map((date) => (
                        <TouchableOpacity
                          key={date.value}
                          style={[
                            styles.dateButton,
                            selectedDate === date.value && styles.selectedDateButton
                          ]}
                          onPress={() => handleDateSelect(date.value)}
                        >
                          <Text style={[
                            styles.dateButtonText,
                            selectedDate === date.value && styles.selectedDateButtonText
                          ]}>
                            {date.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    {/* Selección de hora */}
                    {availableSlots.length > 0 && (
                      <>
                        <Text style={styles.sectionTitle}>Selecciona una hora</Text>
                        <View style={styles.timeSlotsContainer}>
                          {availableSlots.map((slot) => (
                            <TouchableOpacity
                              key={slot}
                              style={[
                                styles.timeSlotButton,
                                selectedTime === slot && styles.selectedTimeSlotButton
                              ]}
                              onPress={() => setSelectedTime(slot)}
                            >
                              <Text style={[
                                styles.timeSlotButtonText,
                                selectedTime === slot && styles.selectedTimeSlotButtonText
                              ]}>
                                {slot}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </>
                    )}

                    {/* Número de invitados */}
                    <Text style={styles.sectionTitle}>Número de invitados</Text>
                    <CustomInput
                      placeholder={`Máximo ${selectedTable.capacity} personas`}
                      value={guestCount}
                      onChangeText={setGuestCount}
                      keyboardType="numeric"
                      style={styles.input}
                    />

                    {/* Solicitudes especiales */}
                    <Text style={styles.sectionTitle}>Solicitudes especiales (opcional)</Text>
                    <CustomInput
                      placeholder="Ej: Celebración de cumpleaños, mesa junto a la ventana..."
                      value={specialRequests}
                      onChangeText={setSpecialRequests}
                      multiline
                      numberOfLines={3}
                      style={[styles.input, styles.textAreaInput]}
                    />
                  </>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                <CustomButton
                  title="Cancelar"
                  variant="outline"
                  onPress={() => setModalVisible(false)}
                  style={styles.modalButton}
                />
                <CustomButton
                  title="Confirmar Reserva"
                  onPress={handleReservation}
                  style={styles.modalButton}
                  disabled={!selectedTable || !selectedDate || !selectedTime || !guestCount}
                />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingTop: Sizes.lg,
    paddingBottom: Sizes.md,
  },
  headerTitle: {
    fontSize: Sizes.display,
    fontWeight: 'bold',
    color: Colors.text,
  },
  addButton: {
    backgroundColor: Colors.surface,
    borderRadius: 25,
    padding: Sizes.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    marginHorizontal: Sizes.lg,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.xs,
    marginBottom: Sizes.lg,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: Sizes.md,
    alignItems: 'center',
    borderRadius: Sizes.borderRadius,
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: Sizes.body,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.surface,
  },
  content: {
    flex: 1,
    paddingHorizontal: Sizes.lg,
  },
  reservationCard: {
    backgroundColor: Colors.surface,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.lg,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reservationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Sizes.md,
  },
  reservationInfo: {
    flex: 1,
    marginRight: Sizes.md,
  },
  reservationTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  reservationDate: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
    textTransform: 'capitalize',
  },
  reservationTime: {
    fontSize: Sizes.body,
    color: Colors.text,
    fontWeight: '600',
  },
  specialRequests: {
    fontSize: Sizes.caption,
    color: Colors.textSecondary,
    marginTop: Sizes.sm,
    fontStyle: 'italic',
  },
  statusBadge: {
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
  },
  activeBadge: {
    backgroundColor: Colors.success + '20',
  },
  pastBadge: {
    backgroundColor: Colors.textSecondary + '20',
  },
  statusText: {
    fontSize: Sizes.caption,
    fontWeight: 'bold',
  },
  activeStatusText: {
    color: Colors.success,
  },
  pastStatusText: {
    color: Colors.textSecondary,
  },
  reservationActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: Sizes.md,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '10',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
    backgroundColor: Colors.error + '10',
  },
  cancelButtonText: {
    fontSize: Sizes.body,
    color: Colors.error,
    fontWeight: '600',
    marginLeft: Sizes.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.xxl * 2,
  },
  emptyTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Sizes.lg,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Sizes.md,
    marginBottom: Sizes.xl,
    lineHeight: 24,
  },
  emptyButton: {
    minWidth: 200,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    width: '95%',
    maxWidth: 500,
    maxHeight: '90%',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalHeader: {
    overflow: 'hidden',
  },
  modalHeaderGradient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.lg,
  },
  modalTitle: {
    fontSize: Sizes.heading,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  closeButton: {
    padding: Sizes.sm,
  },
  modalBody: {
    flex: 1,
    paddingHorizontal: Sizes.lg,
    paddingTop: Sizes.lg,
  },
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
    marginTop: Sizes.lg,
  },
  tablesContainer: {
    marginBottom: Sizes.lg,
  },
  tableCardModal: {
    width: 200,
    marginRight: Sizes.md,
  },
  selectedTableCard: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  datesContainer: {
    marginBottom: Sizes.lg,
  },
  dateButton: {
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    borderRadius: Sizes.borderRadius,
    backgroundColor: Colors.background,
    marginRight: Sizes.md,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  selectedDateButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateButtonText: {
    fontSize: Sizes.body,
    color: Colors.text,
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  selectedDateButtonText: {
    color: Colors.surface,
  },
  timeSlotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Sizes.md,
    marginBottom: Sizes.lg,
  },
  timeSlotButton: {
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    borderRadius: Sizes.borderRadius,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    minWidth: 80,
  },
  selectedTimeSlotButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeSlotButtonText: {
    fontSize: Sizes.body,
    color: Colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  selectedTimeSlotButtonText: {
    color: Colors.surface,
  },
  input: {
    marginBottom: Sizes.lg,
  },
  textAreaInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.lg,
    padding: Sizes.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '15',
  },
  modalButton: {
    flex: 1,
  },
});

export default ReservationsScreen;