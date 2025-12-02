import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { trpc } from '@/src/api/trpc';

export function HybridDashboard() {
  const router = useRouter();
  const [period, setPeriod] = useState<'today' | '7days' | '30days'>('today');
  const [refreshing, setRefreshing] = useState(false);

  const { data: stats, refetch } = trpc.provider.getStats.useQuery({ period });
  const { data: bookings } = trpc.booking.getProviderBookings.useQuery();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number): string => {
    if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `₦${(amount / 1000).toFixed(1)}K`;
    return `₦${amount.toFixed(0)}`;
  };

  const formatPercentage = (value: number): string => {
    return `${Math.abs(value).toFixed(0)}%`;
  };

  const getPeriodLabel = (p: 'today' | '7days' | '30days'): string => {
    if (p === 'today') return 'Today';
    if (p === '7days') return '7 days';
    if (p === '30days') return '30 days';
    return p;
  };

  const getComparisonText = (p: 'today' | '7days' | '30days'): string => {
    if (p === 'today') return 'vs yesterday';
    if (p === '7days') return 'vs previous 7 days';
    if (p === '30days') return 'vs previous 30 days';
    return 'vs previous period';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Dashboard</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.notificationButton}>
              <Ionicons name="notifications-outline" size={24} color="#111827" />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>3</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>HB</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Hybrid Badge */}
        <View style={styles.hybridBadgeContainer}>
          <View style={styles.hybridBadge}>
            <Ionicons name="business" size={16} color="#8B5CF6" />
            <Text style={styles.hybridBadgeText}>Hybrid Business</Text>
          </View>
          <Text style={styles.hybridBadgeSubtext}>Shop & Services</Text>
        </View>

        {/* Period Selector Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.periodTabsContainer}
        >
          <TouchableOpacity
            style={[styles.periodTab, period === 'today' && styles.periodTabActive]}
            onPress={() => setPeriod('today')}
          >
            <Text style={[styles.periodTabText, period === 'today' && styles.periodTabTextActive]}>
              Today
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodTab, period === '7days' && styles.periodTabActive]}
            onPress={() => setPeriod('7days')}
          >
            <Text style={[styles.periodTabText, period === '7days' && styles.periodTabTextActive]}>
              7 days
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodTab, period === '30days' && styles.periodTabActive]}
            onPress={() => setPeriod('30days')}
          >
            <Text style={[styles.periodTabText, period === '30days' && styles.periodTabTextActive]}>
              30 days
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Combined Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Total Transactions */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="swap-horizontal-outline" size={20} color="#9CA3AF" />
              <Text style={styles.statLabel}>Total Transactions</Text>
            </View>
            <View style={styles.statValueContainer}>
              <Text style={styles.statValue}>{stats?.totalOrders || 0}</Text>
              <Ionicons
                name={stats?.ordersChange && stats.ordersChange >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color="#3B82F6"
              />
            </View>
            <View style={styles.statFooter}>
              <Text style={[styles.changeText, (stats?.ordersChange || 0) >= 0 ? styles.positive : styles.negative]}>
                {(stats?.ordersChange || 0) >= 0 ? '↑ ' : '↓ '}
                {formatPercentage(stats?.ordersChange || 0)}
              </Text>
              <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
            </View>
          </View>

          {/* Total Items/Services */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="cube-outline" size={20} color="#9CA3AF" />
              <Text style={styles.statLabel}>Items/Services</Text>
            </View>
            <View style={styles.statValueContainer}>
              <Text style={styles.statValue}>{stats?.orderedItems || 0}</Text>
              <Ionicons
                name={stats?.orderedItemsChange && stats.orderedItemsChange >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color="#3B82F6"
              />
            </View>
            <View style={styles.statFooter}>
              <Text style={[styles.changeText, (stats?.orderedItemsChange || 0) >= 0 ? styles.positive : styles.negative]}>
                {(stats?.orderedItemsChange || 0) >= 0 ? '↑ ' : '↓ '}
                {formatPercentage(stats?.orderedItemsChange || 0)}
              </Text>
              <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
            </View>
          </View>

          {/* Average Value */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="calculator-outline" size={20} color="#9CA3AF" />
              <Text style={styles.statLabel}>Avg. Value</Text>
            </View>
            <View style={styles.statValueContainer}>
              <Text style={styles.statValue}>{formatCurrency(stats?.avgOrderValue || 0)}</Text>
              <Ionicons
                name={stats?.avgValueChange && stats.avgValueChange >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color="#3B82F6"
              />
            </View>
            <View style={styles.statFooter}>
              <Text style={[styles.changeText, (stats?.avgValueChange || 0) >= 0 ? styles.positive : styles.negative]}>
                {(stats?.avgValueChange || 0) >= 0 ? '↑ ' : '↓ '}
                {formatPercentage(stats?.avgValueChange || 0)}
              </Text>
              <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
            </View>
          </View>

          {/* Total Revenue */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="wallet-outline" size={20} color="#9CA3AF" />
              <Text style={styles.statLabel}>Total Revenue</Text>
            </View>
            <View style={styles.statValueContainer}>
              <Text style={styles.statValue}>{formatCurrency(stats?.totalOrderValue || 0)}</Text>
              <Ionicons
                name={stats?.valueChange && stats.valueChange >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color="#3B82F6"
              />
            </View>
            <View style={styles.statFooter}>
              <Text style={[styles.changeText, (stats?.valueChange || 0) >= 0 ? styles.positive : styles.negative]}>
                {(stats?.valueChange || 0) >= 0 ? '↑ ' : '↓ '}
                {formatPercentage(stats?.valueChange || 0)}
              </Text>
              <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityTitle}>Recent Activity</Text>
            <Text style={styles.activityCount}>
              {stats?.totalOrders || 0} total
            </Text>
          </View>

          {bookings && bookings.length > 0 ? (
            bookings.slice(0, 5).map((booking: any) => (
              <TouchableOpacity
                key={booking._id}
                style={styles.activityCard}
                onPress={() => router.push(`/orders/${booking._id}` as any)}
              >
                <View style={styles.activityCardLeft}>
                  <View style={styles.activityType}>
                    <Ionicons
                      name={booking.items ? 'cart-outline' : 'calendar-outline'}
                      size={16}
                      color="#6B7280"
                    />
                    <Text style={styles.activityTypeText}>
                      {booking.items ? 'Order' : 'Appointment'}
                    </Text>
                  </View>
                  <Text style={styles.activityId}>#{booking._id.slice(-6)}</Text>
                  <Text style={styles.activityDate}>
                    {new Date(booking.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                </View>

                <View style={styles.activityCardRight}>
                  <Text style={styles.activityAmount}>₦{booking.totalPrice.toLocaleString()}</Text>
                  <View style={[
                    styles.statusBadge,
                    booking.status === 'completed' && styles.statusBadgeCompleted,
                    booking.status === 'pending' && styles.statusBadgePending,
                    booking.status === 'cancelled' && styles.statusBadgeCancelled,
                  ]}>
                    <Text style={[
                      styles.statusText,
                      booking.status === 'completed' && styles.statusTextCompleted,
                      booking.status === 'pending' && styles.statusTextPending,
                      booking.status === 'cancelled' && styles.statusTextCancelled,
                    ]}>
                      {booking.status}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="layers-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>No activity yet</Text>
              <Text style={styles.emptySubtext}>Transactions will appear here</Text>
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
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  hybridBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  hybridBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F3E8FF',
    borderRadius: 20,
  },
  hybridBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  hybridBadgeSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  periodTabsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  periodTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  periodTabActive: {
    backgroundColor: '#1F2937',
  },
  periodTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodTabTextActive: {
    color: '#FFFFFF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  statFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  positive: {
    color: '#10B981',
  },
  negative: {
    color: '#EF4444',
  },
  comparisonText: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  activitySection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  activityCount: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  activityCard: {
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
  activityCardLeft: {
    flex: 1,
  },
  activityType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  activityTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  activityId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  activityDate: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  activityCardRight: {
    alignItems: 'flex-end',
  },
  activityAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  statusBadgeCompleted: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeCancelled: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  statusTextCompleted: {
    color: '#10B981',
  },
  statusTextPending: {
    color: '#F59E0B',
  },
  statusTextCancelled: {
    color: '#EF4444',
  },
  emptyState: {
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
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
});
