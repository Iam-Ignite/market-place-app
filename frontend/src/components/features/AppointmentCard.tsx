import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export type BookingStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

interface AppointmentCardProps {
  id: string;
  provider: {
    id: string;
    businessName: string;
    address: string;
    photo?: string;
    contactNumber: string;
  };
  serviceName: string;
  price: number;
  date: string;
  timeSlot: string;
  status: BookingStatus;
  declineReason?: string;
  notes?: string;
  hasReview?: boolean;
  onPress?: () => void;
  onReviewPress?: () => void;
}

export function AppointmentCard({
  id,
  provider,
  serviceName,
  price,
  date,
  timeSlot,
  status,
  declineReason,
  notes,
  hasReview,
  onPress,
  onReviewPress,
}: AppointmentCardProps) {
  const router = useRouter();

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentDate = new Date(date);
    appointmentDate.setHours(0, 0, 0, 0);

    const diffTime = appointmentDate.getTime() - today.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Tomorrow';
    } else if (diffDays === -1) {
      return 'Yesterday';
    } else if (diffDays > 1 && diffDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const getStatusConfig = (status: BookingStatus) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pending',
          color: '#FF9500',
          icon: 'time-outline' as const,
          bg: '#FFF4E5',
        };
      case 'accepted':
        return {
          label: 'Confirmed',
          color: '#34C759',
          icon: 'checkmark-circle-outline' as const,
          bg: '#E8F8EC',
        };
      case 'declined':
        return {
          label: 'Declined',
          color: '#FF3B30',
          icon: 'close-circle-outline' as const,
          bg: '#FFE5E5',
        };
      case 'completed':
        return {
          label: 'Completed',
          color: '#8E8E93',
          icon: 'checkmark-done-circle-outline' as const,
          bg: '#F2F2F7',
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          color: '#FF3B30',
          icon: 'close-circle-outline' as const,
          bg: '#FFE5E5',
        };
      default:
        return { label: status, color: '#666', icon: 'help-circle-outline' as const, bg: '#F0F0F0' };
    }
  };

  const statusConfig = getStatusConfig(status);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/appointment/${id}` as any);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.providerInfo}>
          {provider.photo ? (
            <Image source={{ uri: provider.photo }} style={styles.providerImage} />
          ) : (
            <View style={[styles.providerImage, styles.providerImagePlaceholder]}>
              <Ionicons name="person" size={20} color="#666" />
            </View>
          )}
          <View style={styles.providerDetails}>
            <Text style={styles.providerName} numberOfLines={1}>
              {provider.businessName}
            </Text>
            <Text style={styles.serviceName} numberOfLines={1}>
              {serviceName}
            </Text>
          </View>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
          <Ionicons name={statusConfig.icon} size={14} color={statusConfig.color} />
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.appointmentDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
          <View style={styles.detailText}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{formatDate(date)}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={20} color="#3B82F6" />
          <View style={styles.detailText}>
            <Text style={styles.detailLabel}>Time</Text>
            <Text style={styles.detailValue}>{timeSlot}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={20} color="#3B82F6" />
          <View style={styles.detailText}>
            <Text style={styles.detailLabel}>Price</Text>
            <Text style={styles.detailValue}>{formatPrice(price)}</Text>
          </View>
        </View>
      </View>

      {declineReason && (
        <View style={styles.declineSection}>
          <View style={styles.declineHeader}>
            <Ionicons name="alert-circle" size={16} color="#FF3B30" />
            <Text style={styles.declineTitle}>Decline Reason</Text>
          </View>
          <Text style={styles.declineReason}>{declineReason}</Text>
        </View>
      )}

      {notes && (
        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Notes</Text>
          <Text style={styles.notesText} numberOfLines={2}>
            {notes}
          </Text>
        </View>
      )}

      <View style={styles.footer}>
        {status === 'completed' && !hasReview && onReviewPress && (
          <TouchableOpacity style={styles.reviewButton} onPress={onReviewPress}>
            <Ionicons name="star-outline" size={16} color="#3B82F6" />
            <Text style={styles.reviewButtonText}>Write Review</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.viewButton} onPress={handlePress}>
          <Text style={styles.viewButtonText}>View Details</Text>
          <Ionicons name="chevron-forward" size={16} color="#3B82F6" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  providerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  providerImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    marginRight: 12,
  },
  providerImagePlaceholder: {
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  providerDetails: {
    flex: 1,
  },
  providerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 3,
  },
  serviceName: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 10,
  },
  appointmentDetails: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailText: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    marginBottom: 2,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  declineSection: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#FFE5E5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  declineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 5,
  },
  declineTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3B30',
  },
  declineReason: {
    fontSize: 13,
    color: '#FF3B30',
    lineHeight: 18,
  },
  notesSection: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    marginBottom: 3,
  },
  notesText: {
    fontSize: 13,
    color: '#000',
    lineHeight: 18,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  reviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#3B82F6',
  },
  reviewButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3B82F6',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#3B82F6',
  },
  viewButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3B82F6',
  },
});
