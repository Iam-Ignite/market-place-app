import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { trpc } from '@/src/api/trpc';
import { AppointmentTimeline } from '@/src/components/features/AppointmentTimeline';
import { CollapsibleSection } from '@/src/components/features/CollapsibleSection';
import { RescheduleModal } from '@/src/components/features/RescheduleModal';

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);

  console.log('=== APPOINTMENT DETAIL PAGE ===');
  console.log('AppointmentDetail - appointmentId:', id);

  const { data: appointment, isLoading, refetch } = trpc.booking.getById.useQuery(
    { id: id || '' },
    {
      enabled: !!id,
      refetchInterval: 30000, // Poll every 30 seconds for status updates
      refetchIntervalInBackground: false,
    }
  );

  const cancelMutation = trpc.booking.cancel.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Appointment cancelled successfully');
      refetch();
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to cancel appointment');
    },
  });

  const handleRefresh = async () => {
    await refetch();
    setLastUpdated(new Date());
  };

  const handleCallPress = () => {
    if (appointment?.provider.contactNumber) {
      Linking.openURL(`tel:${appointment.provider.contactNumber}`);
    }
  };

  const handleChatPress = () => {
    if (appointment?.provider.userId) {
      router.push(`/(tabs)/messages?userId=${appointment.provider.userId}`);
    }
  };

  const handleDirectionsPress = () => {
    if (appointment?.provider.location) {
      const { latitude, longitude } = appointment.provider.location;
      const url = Platform.select({
        ios: `maps:0,0?q=${latitude},${longitude}`,
        android: `geo:0,0?q=${latitude},${longitude}`,
      });
      if (url) {
        Linking.openURL(url);
      }
    }
  };

  const handleReschedule = () => {
    setShowRescheduleModal(true);
  };

  const handleConfirmReschedule = async (newDate: Date, newTimeSlot: string) => {
    // TODO: Implement actual reschedule API call
    // For now, this is a placeholder that shows the modal UI
    throw new Error('Reschedule API not yet implemented. Please contact the provider directly.');
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment? This action cannot be undone.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            if (id) {
              cancelMutation.mutate({ bookingId: id });
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#F59E0B';
      case 'accepted':
      case 'confirmed':
        return '#3B82F6';
      case 'completed':
        return '#34C759';
      case 'cancelled':
      case 'declined':
        return '#EF4444';
      default:
        return '#94A3B8';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending Confirmation';
      case 'accepted':
        return 'Accepted';
      case 'confirmed':
        return 'Confirmed';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      case 'declined':
        return 'Declined';
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading appointment details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!appointment) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text style={styles.errorText}>Appointment not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push('/(tabs)/bookings')}
          >
            <Text style={styles.backButtonText}>Back to Bookings</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const canCancel = ['pending', 'accepted', 'confirmed'].includes(appointment.status);
  const canReschedule = ['pending', 'accepted', 'confirmed'].includes(appointment.status);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointment Details</Text>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshIcon}>
          <Ionicons name="refresh" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scrollView}>
        {/* Hero Section: Status + Timeline Combined */}
        <View style={styles.heroSection}>
          <View style={styles.statusBadgeNew}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(appointment.status) }]} />
            <Text style={[styles.statusTextNew, { color: getStatusColor(appointment.status) }]}>
              {getStatusLabel(appointment.status)}
            </Text>
          </View>

          {/* Integrated Timeline */}
          {!['declined', 'cancelled'].includes(appointment.status) && (
            <AppointmentTimeline
              currentStatus={appointment.status}
              createdAt={appointment.createdAt}
              updatedAt={appointment.updatedAt}
              date={appointment.date}
              estimatedTime={new Date(appointment.date).toLocaleString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            />
          )}

          {appointment.declineReason && (
            <View style={styles.declineAlert}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.declineText}>{appointment.declineReason}</Text>
            </View>
          )}
        </View>

        {/* Appointment Summary Card - Consolidated */}
        <View style={styles.section}>
          <View style={styles.appointmentCard}>
            <View style={styles.appointmentHeader}>
              <Text style={styles.serviceName}>{appointment.serviceName}</Text>
              <Text style={styles.priceTag}>{formatPrice(appointment.totalPrice)}</Text>
            </View>

            {/* Collapsible Details */}
            <CollapsibleSection
              title="Appointment Details"
              icon="information-circle-outline"
              defaultExpanded={false}
            >
              <View style={styles.detailRow}>
                <Ionicons name="calendar-outline" size={18} color="#6B7280" />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>{formatDate(appointment.date)}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="time-outline" size={18} color="#6B7280" />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Time</Text>
                  <Text style={styles.detailValue}>{appointment.timeSlot}</Text>
                </View>
              </View>

              {appointment.notes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Notes:</Text>
                  <Text style={styles.notesText}>{appointment.notes}</Text>
                </View>
              )}
            </CollapsibleSection>
          </View>
        </View>

        {/* Provider Card - At Bottom */}
        <View style={styles.section}>
          <View style={styles.providerCardNew}>
            <View style={styles.providerHeader}>
              <View style={styles.providerAvatar}>
                {appointment.provider.photos && appointment.provider.photos[0] ? (
                  <Image
                    source={{ uri: appointment.provider.photos[0] }}
                    style={styles.providerAvatarImage}
                  />
                ) : (
                  <Text style={styles.avatarText}>{appointment.provider.businessName.charAt(0)}</Text>
                )}
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>{appointment.provider.businessName}</Text>
                <Text style={styles.providerAddress}>{appointment.provider.address}</Text>
              </View>
            </View>

            <View style={styles.providerActionsNew}>
              <TouchableOpacity style={styles.callButton} onPress={handleCallPress}>
                <Ionicons name="call" size={20} color="#fff" />
                <Text style={styles.callButtonText}>Call Provider</Text>
              </TouchableOpacity>
              <View style={styles.secondaryActions}>
                <TouchableOpacity style={styles.iconButton} onPress={handleChatPress}>
                  <Ionicons name="chatbubble-outline" size={22} color="#3B82F6" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton} onPress={handleDirectionsPress}>
                  <Ionicons name="navigate" size={22} color="#3B82F6" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        {(canReschedule || canCancel) && (
          <View style={styles.actionButtonsContainer}>
            {canReschedule && (
              <TouchableOpacity
                style={[styles.primaryButton, styles.rescheduleButton]}
                onPress={handleReschedule}
              >
                <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
                <Text style={styles.rescheduleButtonText}>Reschedule</Text>
              </TouchableOpacity>
            )}
            {canCancel && (
              <TouchableOpacity
                style={[styles.primaryButton, styles.cancelButton]}
                onPress={handleCancel}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? (
                  <ActivityIndicator size="small" color="#EF4444" />
                ) : (
                  <>
                    <Ionicons name="close-circle-outline" size={20} color="#EF4444" />
                    <Text style={styles.cancelButtonText}>Cancel Appointment</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Last Updated */}
        <Text style={styles.lastUpdated}>
          Last updated: {lastUpdated.toLocaleTimeString()}
        </Text>
      </ScrollView>

      {/* Reschedule Modal */}
      {appointment && (
        <RescheduleModal
          visible={showRescheduleModal}
          onClose={() => setShowRescheduleModal(false)}
          appointmentId={appointment.id}
          currentDate={appointment.date}
          currentTimeSlot={appointment.timeSlot}
          onReschedule={handleConfirmReschedule}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  refreshIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#EF4444',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  providerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  providerImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  providerAddress: {
    fontSize: 14,
    color: '#64748B',
  },
  providerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#3B82F6',
  },
  actionButtonSecondary: {
    backgroundColor: '#E5F3FF',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  actionButtonTextSecondary: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailContent: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  declineReasonRow: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    borderBottomWidth: 0,
    marginTop: 8,
  },
  declineReasonLabel: {
    color: '#EF4444',
  },
  declineReasonValue: {
    color: '#DC2626',
  },
  timelineContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  actionButtonsContainer: {
    gap: 12,
    marginBottom: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  rescheduleButton: {
    backgroundColor: '#E5F3FF',
    borderColor: '#3B82F6',
  },
  rescheduleButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3B82F6',
  },
  cancelButton: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF4444',
  },
  lastUpdated: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 8,
  },
  // New redesigned styles
  scrollView: {
    backgroundColor: '#FFFFFF',
  },
  heroSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  statusBadgeNew: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusTextNew: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  declineAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  declineText: {
    flex: 1,
    fontSize: 14,
    color: '#DC2626',
    lineHeight: 20,
  },
  appointmentCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  serviceName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginRight: 12,
  },
  priceTag: {
    fontSize: 20,
    fontWeight: '800',
    color: '#3B82F6',
  },
  notesContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 6,
  },
  notesText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  providerCardNew: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  providerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  providerAvatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  providerActionsNew: {
    marginTop: 16,
    gap: 12,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#10B981',
    borderRadius: 12,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
});
