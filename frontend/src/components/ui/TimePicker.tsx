import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

interface TimePickerProps {
  label: string;
  value: string; // Format: "HH:MM" (24-hour)
  onChange: (time: string) => void;
  disabled?: boolean;
  error?: string;
}

export function TimePicker({ label, value, onChange, disabled = false, error }: TimePickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [showManualPicker, setShowManualPicker] = useState(false);

  // Convert "HH:MM" to Date object
  const getDateFromTime = (timeString: string): Date => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  // Convert Date to "HH:MM" string
  const formatTime = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Convert "HH:MM" to 12-hour format for display
  const formatDisplay = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const handleNativePick = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate && event.type === 'set') {
      onChange(formatTime(selectedDate));
    }
  };

  const openPicker = () => {
    if (disabled) return;

    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      setShowPicker(true);
    } else {
      setShowManualPicker(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.button, disabled && styles.buttonDisabled, error && styles.buttonError]}
        onPress={openPicker}
        disabled={disabled}
      >
        <Ionicons
          name="time-outline"
          size={20}
          color={disabled ? '#9CA3AF' : '#3B82F6'}
          style={styles.icon}
        />
        <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled]}>
          {value ? formatDisplay(value) : 'Select time'}
        </Text>
        <Ionicons
          name="chevron-down"
          size={20}
          color={disabled ? '#9CA3AF' : '#6B7280'}
        />
      </TouchableOpacity>

      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={14} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Native Time Picker (iOS/Android) */}
      {showPicker && (Platform.OS === 'ios' || Platform.OS === 'android') && (
        <DateTimePicker
          value={getDateFromTime(value || '09:00')}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleNativePick}
        />
      )}

      {/* Manual Time Picker (Web/fallback) */}
      <ManualTimePicker
        visible={showManualPicker}
        value={value || '09:00'}
        onChange={(time) => {
          onChange(time);
          setShowManualPicker(false);
        }}
        onClose={() => setShowManualPicker(false)}
      />
    </View>
  );
}

// Manual time picker for web/fallback
interface ManualTimePickerProps {
  visible: boolean;
  value: string;
  onChange: (time: string) => void;
  onClose: () => void;
}

function ManualTimePicker({ visible, value, onChange, onClose }: ManualTimePickerProps) {
  const [hours, minutes] = value.split(':').map(Number);
  const [selectedHour, setSelectedHour] = useState(hours);
  const [selectedMinute, setSelectedMinute] = useState(minutes);
  const [period, setPeriod] = useState<'AM' | 'PM'>(hours >= 12 ? 'PM' : 'AM');

  const hoursList = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutesList = Array.from({ length: 60 }, (_, i) => i);

  const handleConfirm = () => {
    let finalHour = selectedHour;
    if (period === 'PM' && selectedHour !== 12) {
      finalHour += 12;
    } else if (period === 'AM' && selectedHour === 12) {
      finalHour = 0;
    }

    const timeString = `${finalHour.toString().padStart(2, '0')}:${selectedMinute
      .toString()
      .padStart(2, '0')}`;
    onChange(timeString);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Time</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            {/* Hours */}
            <ScrollView style={styles.pickerColumn} showsVerticalScrollIndicator={false}>
              {hoursList.map((hour) => (
                <TouchableOpacity
                  key={hour}
                  style={[styles.pickerItem, selectedHour === hour && styles.pickerItemSelected]}
                  onPress={() => setSelectedHour(hour)}
                >
                  <Text
                    style={[
                      styles.pickerItemText,
                      selectedHour === hour && styles.pickerItemTextSelected,
                    ]}
                  >
                    {hour.toString().padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.pickerSeparator}>:</Text>

            {/* Minutes */}
            <ScrollView style={styles.pickerColumn} showsVerticalScrollIndicator={false}>
              {minutesList.filter((m) => m % 5 === 0).map((minute) => (
                <TouchableOpacity
                  key={minute}
                  style={[
                    styles.pickerItem,
                    selectedMinute === minute && styles.pickerItemSelected,
                  ]}
                  onPress={() => setSelectedMinute(minute)}
                >
                  <Text
                    style={[
                      styles.pickerItemText,
                      selectedMinute === minute && styles.pickerItemTextSelected,
                    ]}
                  >
                    {minute.toString().padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* AM/PM */}
            <View style={styles.periodColumn}>
              <TouchableOpacity
                style={[styles.periodButton, period === 'AM' && styles.periodButtonSelected]}
                onPress={() => setPeriod('AM')}
              >
                <Text
                  style={[
                    styles.periodButtonText,
                    period === 'AM' && styles.periodButtonTextSelected,
                  ]}
                >
                  AM
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.periodButton, period === 'PM' && styles.periodButtonSelected]}
                onPress={() => setPeriod('PM')}
              >
                <Text
                  style={[
                    styles.periodButtonText,
                    period === 'PM' && styles.periodButtonTextSelected,
                  ]}
                >
                  PM
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
  },
  buttonDisabled: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  buttonError: {
    borderColor: '#EF4444',
  },
  icon: {
    marginRight: 10,
  },
  buttonText: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  buttonTextDisabled: {
    color: '#9CA3AF',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  errorText: {
    fontSize: 13,
    color: '#EF4444',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    height: 240,
  },
  pickerColumn: {
    flex: 1,
    maxHeight: 200,
  },
  pickerItem: {
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 2,
  },
  pickerItemSelected: {
    backgroundColor: '#EFF6FF',
  },
  pickerItemText: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '500',
  },
  pickerItemTextSelected: {
    color: '#3B82F6',
    fontWeight: '700',
  },
  pickerSeparator: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6B7280',
    marginHorizontal: 8,
  },
  periodColumn: {
    marginLeft: 12,
    gap: 8,
  },
  periodButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  periodButtonSelected: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  periodButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodButtonTextSelected: {
    color: '#FFFFFF',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  confirmButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
