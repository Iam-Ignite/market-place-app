import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { trpc } from '@/src/api/trpc';
import { BusinessPreview } from '@/src/components/provider/BusinessPreview';

type FilterType = 'all' | 'pending' | 'in_progress' | 'completed';
type TabType = 'orders' | 'preview';

export default function ProviderOrdersScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  const { data: orders, refetch } = trpc.order.getProviderOrders.useQuery({
    limit: 50,
    skip: 0,
  });

  const { data: bookings } = trpc.booking.getProviderBookings.useQuery();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getFilteredCount = (): number => {
    const allOrders = [...(orders?.orders || []), ...(bookings || [])];
    if (filter === 'all') return allOrders.length;
    if (filter === 'pending') return allOrders.filter((o) => o.status === 'pending').length;
    if (filter === 'in_progress')
      return allOrders.filter((o) =>
        ['confirmed', 'preparing', 'ready', 'accepted'].includes(o.status)
      ).length;
    if (filter === 'completed') return allOrders.filter((o) => o.status === 'completed').length;
    return 0;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Orders</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search" size={22} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Main Tab Switcher */}
      <View style={styles.mainTabContainer}>
        <TouchableOpacity
          style={[styles.mainTab, activeTab === 'orders' && styles.mainTabActive]}
          onPress={() => setActiveTab('orders')}
        >
          <Ionicons
            name="receipt-outline"
            size={20}
            color={activeTab === 'orders' ? '#3B82F6' : '#6B7280'}
          />
          <Text style={[styles.mainTabText, activeTab === 'orders' && styles.mainTabTextActive]}>
            Orders
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.mainTab, activeTab === 'preview' && styles.mainTabActive]}
          onPress={() => setActiveTab('preview')}
        >
          <Ionicons
            name="eye-outline"
            size={20}
            color={activeTab === 'preview' ? '#3B82F6' : '#6B7280'}
          />
          <Text style={[styles.mainTabText, activeTab === 'preview' && styles.mainTabTextActive]}>
            Preview
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'orders' ? (
        <>
          {/* Filter Tabs */}
          <View style={styles.filterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
              <TouchableOpacity
                style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
                onPress={() => setFilter('all')}
              >
                <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterTab, filter === 'pending' && styles.filterTabActive]}
                onPress={() => setFilter('pending')}
              >
                <Text style={[styles.filterText, filter === 'pending' && styles.filterTextActive]}>
                  Pending
                </Text>
                {(orders?.orders.filter((o) => o.status === 'pending').length || 0) > 0 && (
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>
                      {orders?.orders.filter((o) => o.status === 'pending').length}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterTab, filter === 'in_progress' && styles.filterTabActive]}
                onPress={() => setFilter('in_progress')}
              >
                <Text style={[styles.filterText, filter === 'in_progress' && styles.filterTextActive]}>
                  In Progress
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterTab, filter === 'completed' && styles.filterTabActive]}
                onPress={() => setFilter('completed')}
              >
                <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
                  Completed
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Orders List */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {getFilteredCount() === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={64} color="#9CA3AF" />
                <Text style={styles.emptyText}>No {filter !== 'all' && filter} orders</Text>
                <Text style={styles.emptySubtext}>
                  {filter === 'pending'
                    ? 'New orders will appear here'
                    : filter === 'in_progress'
                    ? 'Orders in progress will appear here'
                    : filter === 'completed'
                    ? 'Completed orders will appear here'
                    : 'Orders from customers will appear here'}
                </Text>
              </View>
            ) : (
              <Text style={styles.comingSoon}>Order management UI coming soon...</Text>
            )}
          </ScrollView>
        </>
      ) : (
        <BusinessPreview />
      )}
    </View>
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
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  mainTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  mainTabActive: {
    borderBottomColor: '#3B82F6',
  },
  mainTabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  mainTabTextActive: {
    color: '#3B82F6',
  },
  filterContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterScroll: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    gap: 6,
  },
  filterTabActive: {
    backgroundColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  filterBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
  },
  comingSoon: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 40,
  },
});
