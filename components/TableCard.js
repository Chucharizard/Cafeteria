import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Sizes } from '../constants/Theme';

const TableCard = ({ 
  table, 
  selectedTime,
  onPress, 
  onSelectTime,
  style = {} 
}) => {
  const { 
    number, 
    capacity, 
    location, 
    isAvailable, 
    availableSlots = [],
    description,
    basePrice = 0,
    amenities = []
  } = table;

  return (
    <TouchableOpacity 
      style={[
        styles.container, 
        !isAvailable && styles.unavailable,
        style
      ]} 
      onPress={() => onPress && onPress(table)}
      disabled={!isAvailable}
    >
      <View style={styles.header}>
        <View style={styles.tableInfo}>
          <Text style={styles.tableNumber}>Mesa {number}</Text>
          
          <View style={styles.capacityContainer}>
            <Ionicons name="people" size={16} color={Colors.textSecondary} />
            <Text style={styles.capacity}>{capacity} personas</Text>
          </View>
          
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={16} color={Colors.textSecondary} />
            <Text style={styles.location}>{location}</Text>
          </View>

          {description && (
            <Text style={styles.description}>{description}</Text>
          )}

          {amenities.length > 0 && (
            <View style={styles.amenitiesContainer}>
              {amenities.slice(0, 2).map((amenity, index) => (
                <View key={index} style={styles.amenityTag}>
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        
        <View style={[
          styles.statusIndicator,
          isAvailable ? styles.available : styles.unavailableIndicator
        ]}>
          <Text style={[
            styles.statusText,
            isAvailable ? styles.availableText : styles.unavailableText
          ]}>
            {isAvailable ? 'Disponible' : 'Ocupada'}
          </Text>
        </View>
      </View>
      
      {isAvailable && availableSlots.length > 0 && (
        <View style={styles.slotsContainer}>
          <Text style={styles.slotsLabel}>Horarios disponibles:</Text>
          <View style={styles.slotsGrid}>
            {availableSlots.map((slot, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.timeSlot,
                  selectedTime === slot && styles.selectedTimeSlot
                ]}
                onPress={() => onSelectTime && onSelectTime(slot)}
              >
                <Text style={[
                  styles.timeSlotText,
                  selectedTime === slot && styles.selectedTimeSlotText
                ]}>
                  {slot}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: Sizes.cardRadius,
    padding: Sizes.md,
    marginBottom: Sizes.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  unavailable: {
    opacity: 0.6,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Sizes.sm,
  },
  tableInfo: {
    flex: 1,
  },
  tableNumber: {
    fontSize: Sizes.subtitle,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  capacityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  capacity: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: Sizes.body,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  statusIndicator: {
    paddingHorizontal: Sizes.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  available: {
    backgroundColor: Colors.success + '20',
  },
  unavailableIndicator: {
    backgroundColor: Colors.error + '20',
  },
  statusText: {
    fontSize: Sizes.caption,
    fontWeight: '600',
  },
  availableText: {
    color: Colors.success,
  },
  unavailableText: {
    color: Colors.error,
  },
  slotsContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
    paddingTop: Sizes.sm,
  },
  slotsLabel: {
    fontSize: Sizes.body,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Sizes.xs,
  },
  timeSlot: {
    backgroundColor: Colors.background,
    paddingHorizontal: Sizes.sm,
    paddingVertical: Sizes.xs,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    marginRight: Sizes.xs,
    marginBottom: Sizes.xs,
  },
  selectedTimeSlot: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeSlotText: {
    fontSize: Sizes.caption,
    color: Colors.text,
    fontWeight: '500',
  },
  selectedTimeSlotText: {
    color: Colors.surface,
    fontWeight: 'bold',
  },
});

export default TableCard;
