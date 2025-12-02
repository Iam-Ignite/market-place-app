import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TimePicker } from '@/src/components/ui/TimePicker';

export interface DaySchedule {
  open: string; // "HH:MM" format
  close: string; // "HH:MM" format
  closed: boolean;
}

export interface OpeningHoursInfo {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

interface OpeningHoursStepProps {
  data: OpeningHoursInfo;
  onChange: (data: OpeningHoursInfo) => void;
  errors: Partial<Record<keyof OpeningHoursInfo, string>>;
}

const DAYS: Array<keyof OpeningHoursInfo> = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

const DAY_LABELS: Record<keyof OpeningHoursInfo, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export function OpeningHoursStep({ data, onChange, errors }: OpeningHoursStepProps) {
  const updateDay = (day: keyof OpeningHoursInfo, schedule: Partial<DaySchedule>) => {
    onChange({
      ...data,
      [day]: {
        ...data[day],
        ...schedule,
      },
    });
  };

  const toggleDay = (day: keyof OpeningHoursInfo) => {
    updateDay(day, { closed: !data[day].closed });
  };

  const applyToAll = () => {
    const mondaySchedule = data.monday;
    const updatedData = { ...data };

    DAYS.forEach((day) => {
      if (day !== 'monday') {
        updatedData[day] = {
          ...mondaySchedule,
        };
      }
    });

    onChange(updatedData);
  };

  const setWeekdaysOnly = () => {
    const updatedData = { ...data };

    // Monday to Friday: Open
    ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].forEach((day) => {
      updatedData[day as keyof OpeningHoursInfo] = {
        open: '09:00',
        close: '18:00',
        closed: false,
      };
    });

    // Weekend: Closed
    updatedData.saturday = { ...updatedData.saturday, closed: true };
    updatedData.sunday = { ...updatedData.sunday, closed: true };

    onChange(updatedData);
  };

  const setAlwaysOpen = () => {
    const updatedData = { ...data };

    DAYS.forEach((day) => {
      updatedData[day] = {
        open: '09:00',
        close: '18:00',
        closed: false,
      };
    });

    onChange(updatedData);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Set your operating hours</Text>
        <Text style={styles.subtitle}>
          Let customers know when you're available
        </Text>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.quickActionsLabel}>Quick Setup:</Text>
          <View style={styles.quickActionsButtons}>
            <TouchableOpacity style={styles.quickButton} onPress={setWeekdaysOnly}>
              <Ionicons name="briefcase-outline" size={16} color="#3B82F6" />
              <Text style={styles.quickButtonText}>Mon-Fri Only</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickButton} onPress={setAlwaysOpen}>
              <Ionicons name="calendar-outline" size={16} color="#3B82F6" />
              <Text style={styles.quickButtonText}>7 Days/Week</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickButton} onPress={applyToAll}>
              <Ionicons name="copy-outline" size={16} color="#3B82F6" />
              <Text style={styles.quickButtonText}>Copy Monday</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Days Schedule */}
        <View style={styles.scheduleContainer}>
          {DAYS.map((day) => (
            <View key={day} style={styles.dayRow}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayLabel}>{DAY_LABELS[day]}</Text>
                <TouchableOpacity
                  style={[styles.toggleButton, data[day].closed && styles.toggleButtonClosed]}
                  onPress={() => toggleDay(day)}
                >
                  <Ionicons
                    name={data[day].closed ? 'close-circle' : 'checkmark-circle'}
                    size={20}
                    color={data[day].closed ? '#EF4444' : '#10B981'}
                  />
                  <Text
                    style={[
                      styles.toggleButtonText,
                      data[day].closed && styles.toggleButtonTextClosed,
                    ]}
                  >
                    {data[day].closed ? 'Closed' : 'Open'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!data[day].closed && (
                <View style={styles.timePickersRow}>
                  <View style={styles.timePickerWrapper}>
                    <TimePicker
                      label="Opening Time"
                      value={data[day].open}
                      onChange={(time) => updateDay(day, { open: time })}
                    />
                  </View>
                  <View style={styles.timeSeparator}>
                    <Text style={styles.timeSeparatorText}>to</Text>
                  </View>
                  <View style={styles.timePickerWrapper}>
                    <TimePicker
                      label="Closing Time"
                      value={data[day].close}
                      onChange={(time) => updateDay(day, { close: time })}
                    />
                  </View>
                </View>
              )}

              {errors[day] && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={12} color="#EF4444" />
                  <Text style={styles.errorText}>{errors[day]}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 You can update your operating hours anytime from your provider dashboard
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 22,
  },
  quickActions: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  quickActionsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 12,
  },
  quickActionsButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  quickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  quickButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
  },
  scheduleContainer: {
    gap: 20,
  },
  dayRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 20,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  toggleButtonClosed: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  toggleButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#10B981',
  },
  toggleButtonTextClosed: {
    color: '#EF4444',
  },
  timePickersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timePickerWrapper: {
    flex: 1,
  },
  timeSeparator: {
    paddingTop: 20,
  },
  timeSeparatorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
  },
  infoBox: {
    marginTop: 24,
    padding: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  infoText: {
    fontSize: 13,
    color: '#166534',
    lineHeight: 20,
  },
});
