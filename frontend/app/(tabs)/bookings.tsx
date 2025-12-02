import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { trpc } from '@/src/api/trpc';
import { OrderCard, OrderStatus } from '@/src/components/features/OrderCard';
import { AppointmentCard, BookingStatus } from '@/src/components/features/AppointmentCard';
import { ReviewModal } from '@/src/components/features/ReviewModal';

type UnifiedItemType = 'order' | 'appointment';
type UnifiedStatus = 'active' | 'completed' | 'cancelled' | 'all';

interface UnifiedItem {
  id: string;
  type: UnifiedItemType;
  status: string;
  createdAt: string;
  provider: any;
  totalPrice: number;
  hasReview?: boolean;
  // Order specific
  items?: any[];
  // Appointment specific
  serviceName?: string;
  date?: string;
  timeSlot?: string;
  declineReason?: string;
  notes?: string;
}


export default function BookingsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  // Fetch both orders and appointments (no status filter at query level for unified view)
  const { data: ordersData, isLoading: ordersLoading, refetch: refetchOrders } = trpc.order.getMyOrders.useQuery({
    limit: 50,
    skip: 0,
  });

  const { data: appointmentsData, isLoading: appointmentsLoading, refetch: refetchAppointments } = trpc.booking.getMyBookings.useQuery({});

  const isLoading = ordersLoading || appointmentsLoading;

  // Helper function to determine if status is active
  const isActiveStatus = (status: string): boolean => {
    const activeStatuses = ['pending', 'confirmed', 'accepted', 'preparing', 'ready', 'in-progress'];
    return activeStatuses.includes(status);
  };

  // Helper function to determine if status is cancelled
  const isCancelledStatus = (status: string): boolean => {
    return status === 'cancelled' || status === 'declined';
  };

  // Create unified data array with smart sorting
  const unifiedData = useMemo((): UnifiedItem[] => {
    const orders = ordersData?.orders || [];
    const appointments = appointmentsData?.bookings || [];

    // Combine and tag with type
    const combined: UnifiedItem[] = [
      ...orders.map(order => ({
        id: order.id,
        type: 'order' as UnifiedItemType,
        status: order.status,
        createdAt: order.createdAt,
        provider: order.provider,
        totalPrice: order.totalPrice,
        hasReview: order.hasReview,
        items: order.items,
      })),
      ...appointments.map(apt => ({
        id: apt.id,
        type: 'appointment' as UnifiedItemType,
        status: apt.status,
        createdAt: apt.createdAt,
        provider: apt.provider,
        totalPrice: apt.totalPrice,
        hasReview: apt.hasReview,
        serviceName: apt.serviceName,
        date: apt.date,
        timeSlot: apt.timeSlot,
        declineReason: apt.declineReason,
        notes: apt.notes,
      })),
    ];

    // Smart sort: active items first, then by date (newest first)
    return combined.sort((a, b) => {
      const aIsActive = isActiveStatus(a.status);
      const bIsActive = isActiveStatus(b.status);

      // Active items come first
      if (aIsActive && !bIsActive) return -1;
      if (!aIsActive && bIsActive) return 1;

      // Both active or both inactive, sort by date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [ordersData, appointmentsData]);

  // Apply search filter to unified data
  const filteredData = useMemo(() => {
    if (!unifiedData || unifiedData.length === 0) return [];

    let filtered = [...unifiedData];

    // Apply search filter (search by provider name or service name)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((item) => {
        const providerMatch = item.provider?.businessName?.toLowerCase().includes(query);
        const serviceMatch = item.type === 'appointment' && item.serviceName?.toLowerCase().includes(query);
        return providerMatch || serviceMatch;
      });
    }

    return filtered;
  }, [unifiedData, searchQuery]);

  const data = filteredData;

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchOrders(), refetchAppointments()]);
    setRefreshing(false);
  };

  const renderEmptyState = () => {
    if (isLoading) return null;

    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="file-tray-outline" size={64} color="#ccc" />
        <Text style={styles.emptyTitle}>No Activity Yet</Text>
        <Text style={styles.emptySubtitle}>Your orders and appointments will appear here</Text>
      </View>
    );
  };

  // Group data by date for timeline view
  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: UnifiedItem[] }[] = [];

    data.forEach((item) => {
      const dateStr = new Date(item.createdAt).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const existingGroup = groups.find((g) => g.date === dateStr);
      if (existingGroup) {
        existingGroup.items.push(item);
      } else {
        groups.push({ date: dateStr, items: [item] });
      }
    });

    return groups;
  }, [data]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>My Orders</Text>
          {data.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{data.length}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by provider or service..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {/* Quick Stats Bar */}
      {!isLoading && data.length > 0 && (
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {data.filter(item => isActiveStatus(item.status)).length}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {data.filter(item => item.status === 'completed').length}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{data.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      )}

      {/* Timeline List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading your activity...</Text>
        </View>
      ) : (
        <FlatList
          data={groupedByDate}
          keyExtractor={(group) => group.date}
          renderItem={({ item: group, index }) => (
            <View key={group.date}>
              {/* Date Header with Timeline Connector */}
              <View style={styles.dateHeaderContainer}>
                {index > 0 && <View style={styles.timelineConnectorTop} />}
                <View style={styles.dateHeaderContent}>
                  <View style={styles.dateCircle} />
                  <Text style={styles.dateHeaderText}>{group.date}</Text>
                </View>
              </View>

              {/* Items for this date */}
              {group.items.map((item, itemIndex) => (
                <View key={`${item.type}-${item.id}`} style={styles.itemContainer}>
                  {item.type === 'order' ? (
                    <OrderCard
                      id={item.id}
                      provider={item.provider}
                      items={item.items!}
                      totalPrice={item.totalPrice}
                      status={item.status as OrderStatus}
                      createdAt={item.createdAt}
                      hasReview={item.hasReview}
                      onReviewPress={() => {
                        setSelectedBooking({ ...item, isOrder: true });
                        setReviewModalVisible(true);
                      }}
                    />
                  ) : (
                    <AppointmentCard
                      id={item.id}
                      provider={item.provider}
                      serviceName={item.serviceName!}
                      price={item.totalPrice}
                      date={item.date!}
                      timeSlot={item.timeSlot!}
                      status={item.status as BookingStatus}
                      declineReason={item.declineReason}
                      notes={item.notes}
                      hasReview={item.hasReview}
                      onReviewPress={() => {
                        setSelectedBooking(item);
                        setReviewModalVisible(true);
                      }}
                    />
                  )}

                  {/* Timeline connector between items */}
                  {itemIndex < group.items.length - 1 && (
                    <View style={styles.timelineConnectorBetween} />
                  )}
                </View>
              ))}
            </View>
          )}
          ListHeaderComponent={null}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        />
      )}

      {/* Review Modal */}
      {selectedBooking && (
        <ReviewModal
          visible={reviewModalVisible}
          onClose={() => {
            setReviewModalVisible(false);
            setSelectedBooking(null);
          }}
          bookingId={selectedBooking.isOrder ? undefined : selectedBooking.id}
          orderId={selectedBooking.isOrder ? selectedBooking.id : undefined}
          providerName={selectedBooking.provider.businessName}
          onSuccess={() => {
            if (selectedBooking.isOrder) {
              refetchOrders();
            } else {
              refetchAppointments();
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },
  countBadge: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    minWidth: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  refreshButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 8,
  },
  // Stats Bar
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#3B82F6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
    // marginRight: 8,
    // marginLeft: 8,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 32,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
  },
  // Timeline styles
  dateHeaderContainer: {
    position: 'relative',
    paddingLeft: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  timelineConnectorTop: {
    position: 'absolute',
    left: 29,
    top: -24,
    width: 2,
    height: 24,
    backgroundColor: '#E5E5E5',
  },
  dateHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dateCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3B82F6',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateHeaderText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemContainer: {
    position: 'relative',
    paddingLeft: 20,
  },
  timelineConnectorBetween: {
    position: 'absolute',
    left: 24,
    top: 0,
    width: 2,
    height: '100%',
    backgroundColor: '#E5E5E5',
  },
});
