import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { DashboardStats } from '@/src/components/provider/DashboardStats';
import { HybridDashboard } from '@/src/components/provider/HybridDashboard';
import { trpc } from '@/src/api/trpc';

export default function ProviderDashboard() {
  const router = useRouter();
  const [period, setPeriod] = useState<'today' | '7days' | '30days'>('today');
  const [refreshing, setRefreshing] = useState(false);

  // Get provider info to determine business types
  const { data: provider, isLoading: providerLoading } = trpc.provider.getMyProfile.useQuery();
  const { data: stats, refetch, isLoading } = trpc.provider.getStats.useQuery({ period });
  const { data: orders } = trpc.order.getProviderOrders.useQuery({ limit: 10, skip: 0 });
  const { data: bookings } = trpc.booking.getProviderBookings.useQuery();

  // Redirect if provider profile doesn't exist (user didn't complete onboarding)
  React.useEffect(() => {
    if (!providerLoading && !provider) {
      // Provider signed up but never completed onboarding
      router.replace('/(auth)/provider-onboarding' as any);
    }
  }, [provider, providerLoading, router]);

  // Redirect to business type selection if business types not set
  React.useEffect(() => {
    if (provider && !provider.primaryBusinessType) {
      router.replace('/(auth)/business-type-selection' as any);
    }
  }, [provider, router]);

  // Determine business types
  const enabledTypes = provider?.enabledBusinessTypes || [];
  const hasShop = enabledTypes.includes('shop') || provider?.serviceType === 'shop';
  const hasService = enabledTypes.includes('service') || provider?.serviceType === 'personal';
  const isHybrid = hasShop && hasService;

  // Show loading state while fetching provider
  if (providerLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  // If business types not set yet, show loading
  if (provider && !provider.primaryBusinessType) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  // If hybrid business, show hybrid dashboard
  if (isHybrid) {
    return <HybridDashboard />;
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handlePendingPress = () => {
    router.push('/orders?filter=pending' as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Order</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.notificationButton}>
              <Ionicons name="notifications-outline" size={24} color="#111827" />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>3</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>FK</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Stats Section */}
        <DashboardStats
          period={period}
          totalOrders={stats?.totalOrders || 0}
          totalOrderValue={stats?.totalOrderValue || 0}
          orderedItems={stats?.orderedItems || 0}
          avgOrderValue={stats?.avgOrderValue || 0}
          ordersChange={stats?.ordersChange || 0}
          valueChange={stats?.valueChange || 0}
          avgValueChange={stats?.avgValueChange || 0}
          orderedItemsChange={stats?.orderedItemsChange || 0}
          onPeriodChange={setPeriod}
        />

        {/* Order List Section */}
        <View style={styles.orderListSection}>
          <View style={styles.orderListHeader}>
            <Text style={styles.totalOrderText}>
              Total order: <Text style={styles.totalOrderCount}>{stats?.totalOrders || 0}</Text>
            </Text>
          </View>

          {/* Orders */}
          {bookings && bookings.length > 0 ? (
            bookings.slice(0, 10).map((booking: any) => (
              <TouchableOpacity
                key={booking._id}
                style={styles.orderCard}
                onPress={() => router.push(`/orders/${booking._id}` as any)}
              >
                <View style={styles.orderCardLeft}>
                  <View style={styles.orderNumberRow}>
                    <View style={styles.redDot} />
                    <Text style={styles.orderNumber}>Order-{booking._id.slice(-5)}</Text>
                  </View>
                  <Text style={styles.orderDate}>
                    {new Date(booking.createdAt).toLocaleDateString('en-US', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                </View>

                <View style={styles.orderCardRight}>
                  <Text style={styles.orderAmount}>₦{booking.totalPrice.toLocaleString()}</Text>
                  <View style={styles.orderStatusRow}>
                    {booking.paymentStatus === 'paid' && (
                      <View style={styles.statusBadgePaid}>
                        <View style={styles.statusDotPaid} />
                        <Text style={styles.statusTextPaid}>Paid</Text>
                      </View>
                    )}
                    {booking.status === 'cancelled' ? (
                      <View style={styles.statusBadgeCancelled}>
                        <View style={styles.statusDotCancelled} />
                        <Text style={styles.statusTextCancelled}>Cancelled</Text>
                      </View>
                    ) : booking.status !== 'completed' ? (
                      <View style={styles.statusBadgeUnfulfilled}>
                        <Ionicons name="cube-outline" size={12} color="#6B7280" />
                        <Text style={styles.statusTextUnfulfilled}>Unfulfilled</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyOrderState}>
              <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyOrderText}>No orders yet</Text>
              <Text style={styles.emptyOrderSubtext}>Orders will appear here once customers place them</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  orderListSection: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  orderListHeader: {
    marginBottom: 12,
  },
  totalOrderText: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  totalOrderCount: {
    fontWeight: '700',
    color: '#111827',
  },
  orderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  orderCardLeft: {
    flex: 1,
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  orderDate: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  orderCardRight: {
    alignItems: 'flex-end',
  },
  orderAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  orderStatusRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadgePaid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusDotPaid: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  statusTextPaid: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
  },
  statusBadgeCancelled: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusDotCancelled: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  statusTextCancelled: {
    fontSize: 11,
    fontWeight: '600',
    color: '#EF4444',
  },
  statusBadgeUnfulfilled: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusTextUnfulfilled: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  emptyOrderState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyOrderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  emptyOrderSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
});
