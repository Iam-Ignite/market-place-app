import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { trpc } from '@/src/api/trpc';

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface AppointmentBookingModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  providerId: string;
  providerName: string;
  service: Service;
}

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '01:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
];

export function AppointmentBookingModal({
  visible,
  onClose,
  onSuccess,
  providerId,
  providerName,
  service,
}: AppointmentBookingModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createBookingMutation = trpc.booking.create.useMutation();

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  // Generate next 14 days
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const formatDateDisplay = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);

    if (dateOnly.getTime() === today.getTime()) {
      return 'Today';
    } else if (dateOnly.getTime() === tomorrow.getTime()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const formatDateFull = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDayOfWeek = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTimeSlot) {
      Alert.alert('Missing Information', 'Please select both date and time', [{ text: 'OK' }]);
      return;
    }

    setIsSubmitting(true);

    try {
      const bookingInput = {
        providerId,
        serviceId: service.id,
        serviceName: service.name,
        date: selectedDate.toISOString(),
        timeSlot: selectedTimeSlot,
        notes: notes.trim() || undefined,
      };

      await createBookingMutation.mutateAsync(bookingInput);

      // Reset form
      setSelectedDate(null);
      setSelectedTimeSlot(null);
      setNotes('');

      Alert.alert(
        'Booking Confirmed!',
        `Your appointment has been booked for ${formatDateFull(selectedDate)} at ${selectedTimeSlot}`,
        [
          {
            text: 'OK',
            onPress: onSuccess,
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Booking Failed', error.message || 'Failed to book appointment. Please try again.', [
        { text: 'OK' },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setSelectedDate(null);
      setSelectedTimeSlot(null);
      setNotes('');
      onClose();
    }
  };

  const availableDates = getAvailableDates();

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Book Appointment</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton} disabled={isSubmitting}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Service Info */}
            <View style={styles.serviceSection}>
              <View style={styles.serviceHeader}>
                <Text style={styles.sectionLabel}>Service</Text>
              </View>
              <View style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.providerName}>{providerName}</Text>
                </View>
                <View style={styles.serviceDetails}>
                  <Text style={styles.servicePrice}>{formatPrice(service.price)}</Text>
                  <Text style={styles.serviceDuration}>{formatDuration(service.duration)}</Text>
                </View>
              </View>
            </View>

            {/* Date Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Select Date</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dateScroll}
              >
                {availableDates.map((date, index) => {
                  const isSelected =
                    selectedDate && date.toDateString() === selectedDate.toDateString();
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[styles.dateCard, isSelected && styles.dateCardSelected]}
                      onPress={() => setSelectedDate(date)}
                      disabled={isSubmitting}
                    >
                      <Text style={[styles.dateDayOfWeek, isSelected && styles.dateTextSelected]}>
                        {getDayOfWeek(date)}
                      </Text>
                      <Text style={[styles.dateDay, isSelected && styles.dateTextSelected]}>
                        {date.getDate()}
                      </Text>
                      <Text style={[styles.dateLabel, isSelected && styles.dateTextSelected]}>
                        {formatDateDisplay(date)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Time Slot Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Select Time</Text>
              <View style={styles.timeGrid}>
                {TIME_SLOTS.map((slot) => {
                  const isSelected = selectedTimeSlot === slot;
                  return (
                    <TouchableOpacity
                      key={slot}
                      style={[styles.timeSlot, isSelected && styles.timeSlotSelected]}
                      onPress={() => setSelectedTimeSlot(slot)}
                      disabled={isSubmitting}
                    >
                      <Text style={[styles.timeSlotText, isSelected && styles.timeSlotTextSelected]}>
                        {slot}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Notes */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Additional Notes (Optional)</Text>
              <TextInput
                style={styles.notesInput}
                placeholder="Any special requests or information..."
                placeholderTextColor="#999"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!isSubmitting}
              />
            </View>

            {/* Summary */}
            {selectedDate && selectedTimeSlot && (
              <View style={styles.summarySection}>
                <View style={styles.summaryCard}>
                  <Ionicons name="calendar" size={24} color="#007AFF" />
                  <View style={styles.summaryInfo}>
                    <Text style={styles.summaryLabel}>Your Appointment</Text>
                    <Text style={styles.summaryValue}>
                      {formatDateFull(selectedDate)} at {selectedTimeSlot}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            <View style={{ height: 120 }} />
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.bookButton,
                (!selectedDate || !selectedTimeSlot || isSubmitting) && styles.bookButtonDisabled,
              ]}
              onPress={handleBookAppointment}
              disabled={!selectedDate || !selectedTimeSlot || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.bookButtonText}>Booking...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color="#fff" />
                  <Text style={styles.bookButtonText}>
                    Confirm Booking • {formatPrice(service.price)}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '95%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  serviceSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  serviceHeader: {
    marginBottom: 12,
  },
  serviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  providerName: {
    fontSize: 14,
    color: '#666',
  },
  serviceDetails: {
    alignItems: 'flex-end',
  },
  servicePrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  serviceDuration: {
    fontSize: 13,
    color: '#666',
  },
  dateScroll: {
    paddingRight: 20,
    gap: 12,
  },
  dateCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    minWidth: 80,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dateCardSelected: {
    backgroundColor: '#E5F3FF',
    borderColor: '#007AFF',
  },
  dateDayOfWeek: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  dateDay: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
  },
  dateTextSelected: {
    color: '#007AFF',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeSlot: {
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: '30%',
    alignItems: 'center',
  },
  timeSlotSelected: {
    backgroundColor: '#E5F3FF',
    borderColor: '#007AFF',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  timeSlotTextSelected: {
    color: '#007AFF',
  },
  notesInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: '#000',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  summarySection: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  summaryInfo: {
    marginLeft: 12,
    flex: 1,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#007AFF',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#fff',
  },
  bookButton: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  bookButtonDisabled: {
    backgroundColor: '#A8E6B8',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
