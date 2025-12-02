import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BusinessInfo } from './BusinessInfoStep';
import type { LocationContactInfo } from './LocationContactStep';
import type { PhotosInfo } from './PhotosStep';
import type { Service, ServicesInfo } from './ServicesStep';
import type { OpeningHoursInfo } from './OpeningHoursStep';

interface ReviewStepProps {
  businessInfo: BusinessInfo;
  locationContact: LocationContactInfo;
  photos: PhotosInfo;
  services: ServicesInfo;
  openingHours: OpeningHoursInfo;
  onEdit: (step: number) => void;
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const DAY_LABELS: Record<(typeof DAYS)[number], string> = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
};

export function ReviewStep({
  businessInfo,
  locationContact,
  photos,
  services,
  openingHours,
  onEdit,
}: ReviewStepProps) {
  const isShop = businessInfo.serviceType === 'shop';
  const itemsLabel = isShop ? 'Products' : 'Services';

  const formatTime = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const formatPrice = (price: string): string => {
    const num = parseFloat(price);
    return `₦${num.toLocaleString()}`;
  };

  const formatDuration = (duration: string): string => {
    const num = parseInt(duration);
    if (num < 60) return `${num} mins`;
    const hours = Math.floor(num / 60);
    const mins = num % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Review your information</Text>
        <Text style={styles.subtitle}>
          Check everything before submitting. You can edit later from your dashboard.
        </Text>

        {/* Business Info Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Business Information</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => onEdit(1)}>
              <Ionicons name="pencil" size={16} color="#3B82F6" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Business Type</Text>
            <View style={styles.typeBadge}>
              <Ionicons
                name={businessInfo.serviceType === 'shop' ? 'storefront' : 'person'}
                size={16}
                color="#3B82F6"
              />
              <Text style={styles.typeBadgeText}>
                {businessInfo.serviceType === 'shop' ? 'Product Shop' : 'Personal Service'}
              </Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Business Name</Text>
            <Text style={styles.infoValue}>{businessInfo.businessName}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Category</Text>
            <Text style={styles.infoValue}>{businessInfo.categoryName}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Description</Text>
            <Text style={styles.infoValue} numberOfLines={3}>
              {businessInfo.description}
            </Text>
          </View>
        </View>

        {/* Location & Contact Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Location & Contact</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => onEdit(2)}>
              <Ionicons name="pencil" size={16} color="#3B82F6" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValue}>{locationContact.address}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Coordinates</Text>
            <Text style={styles.infoValueSmall}>
              {locationContact.latitude?.toFixed(6)}, {locationContact.longitude?.toFixed(6)}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Contact Number</Text>
            <Text style={styles.infoValue}>{locationContact.contactNumber}</Text>
          </View>
        </View>

        {/* Photos Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Photos ({photos.photos.length})</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => onEdit(3)}>
              <Ionicons name="pencil" size={16} color="#3B82F6" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photosContainer}
          >
            {photos.photos.map((photo, index) => (
              <View key={index} style={styles.photoWrapper}>
                <Image source={{ uri: photo }} style={styles.photo} />
                {index === 0 && (
                  <View style={styles.primaryBadge}>
                    <Text style={styles.primaryText}>Primary</Text>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Services/Products Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{itemsLabel} ({services.services.length})</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => onEdit(4)}>
              <Ionicons name="pencil" size={16} color="#3B82F6" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {services.services.map((service, index) => (
            <View key={service.id} style={styles.serviceCard}>
              <View style={styles.serviceHeader}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.servicePrice}>{formatPrice(service.price)}</Text>
              </View>
              {service.duration && (
                <View style={styles.serviceDuration}>
                  <Ionicons name="time-outline" size={14} color="#6B7280" />
                  <Text style={styles.serviceDurationText}>
                    {isShop ? `Prep: ${formatDuration(service.duration)}` : formatDuration(service.duration)}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Opening Hours Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Opening Hours</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => onEdit(5)}>
              <Ionicons name="pencil" size={16} color="#3B82F6" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {DAYS.map((day) => (
            <View key={day} style={styles.hoursRow}>
              <Text style={styles.dayLabel}>{DAY_LABELS[day]}</Text>
              {openingHours[day].closed ? (
                <Text style={styles.closedText}>Closed</Text>
              ) : (
                <Text style={styles.hoursText}>
                  {formatTime(openingHours[day].open)} - {formatTime(openingHours[day].close)}
                </Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.finalNote}>
          <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          <Text style={styles.finalNoteText}>
            Everything looks good! Review your information and tap "Complete Setup" to finish.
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
    marginBottom: 32,
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
  },
  infoItem: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  infoValueSmall: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  typeBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  photosContainer: {
    gap: 12,
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 120,
    height: 90,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  primaryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  serviceCard: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  servicePrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#3B82F6',
  },
  serviceDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  serviceDurationText: {
    fontSize: 13,
    color: '#6B7280',
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    width: 40,
  },
  hoursText: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
  },
  closedText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '600',
  },
  finalNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10B981',
    marginTop: 8,
  },
  finalNoteText: {
    flex: 1,
    fontSize: 14,
    color: '#166534',
    lineHeight: 20,
    fontWeight: '500',
  },
});
