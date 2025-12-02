import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface OrderAnalyticsProps {
  orders: any[];
  appointments: any[];
}

interface AnalyticCard {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
}

export function OrderAnalytics({ orders, appointments }: OrderAnalyticsProps) {
  // Calculate analytics
  const totalOrders = orders.length;
  const totalAppointments = appointments.length;
  const totalBookings = totalOrders + totalAppointments;

  // Calculate total spent
  const totalSpent = [...orders, ...appointments].reduce((sum, item) => sum + (item.totalPrice || 0), 0);

  // Count completed bookings
  const completedCount = [...orders, ...appointments].filter(
    (item) => item.status === 'completed'
  ).length;

  // Count pending/active bookings
  const activeCount = [...orders, ...appointments].filter(
    (item) => ['pending', 'confirmed', 'accepted', 'preparing', 'ready'].includes(item.status)
  ).length;

  // Calculate average order value
  const avgOrderValue = totalBookings > 0 ? totalSpent / totalBookings : 0;

  // Find most used provider
  const providerCounts: Record<string, { name: string; count: number }> = {};
  [...orders, ...appointments].forEach((item) => {
    const providerId = item.provider?.id;
    const providerName = item.provider?.businessName || item.provider?.name || 'Unknown';
    if (providerId) {
      if (!providerCounts[providerId]) {
        providerCounts[providerId] = { name: providerName, count: 0 };
      }
      providerCounts[providerId].count++;
    }
  });

  const topProvider = Object.values(providerCounts).sort((a, b) => b.count - a.count)[0];

  const analytics: AnalyticCard[] = [
    {
      title: 'Total Bookings',
      value: totalBookings.toString(),
      icon: 'receipt-outline',
      color: '#3B82F6',
      bgColor: '#EFF6FF',
    },
    {
      title: 'Total Spent',
      value: `₹${totalSpent.toLocaleString()}`,
      icon: 'cash-outline',
      color: '#10B981',
      bgColor: '#ECFDF5',
    },
    {
      title: 'Completed',
      value: completedCount.toString(),
      icon: 'checkmark-circle-outline',
      color: '#34C759',
      bgColor: '#F0FDF4',
    },
    {
      title: 'Active',
      value: activeCount.toString(),
      icon: 'time-outline',
      color: '#F59E0B',
      bgColor: '#FEF3C7',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Activity</Text>
        <Ionicons name="stats-chart" size={20} color="#666" />
      </View>

      {/* Analytics Cards Grid */}
      <View style={styles.grid}>
        {analytics.map((item, index) => (
          <View key={index} style={styles.card}>
            <View style={[styles.iconContainer, { backgroundColor: item.bgColor }]}>
              <Ionicons name={item.icon} size={24} color={item.color} />
            </View>
            <Text style={styles.cardValue}>{item.value}</Text>
            <Text style={styles.cardTitle}>{item.title}</Text>
          </View>
        ))}
      </View>

      {/* Additional Insights */}
      <View style={styles.insightsContainer}>
        {avgOrderValue > 0 && (
          <View style={styles.insightRow}>
            <Ionicons name="trending-up" size={18} color="#666" />
            <Text style={styles.insightText}>
              Average order value: <Text style={styles.insightValue}>₹{avgOrderValue.toFixed(0)}</Text>
            </Text>
          </View>
        )}
        {topProvider && (
          <View style={styles.insightRow}>
            <Ionicons name="star" size={18} color="#F59E0B" />
            <Text style={styles.insightText}>
              Most visited: <Text style={styles.insightValue}>{topProvider.name}</Text> ({topProvider.count}x)
            </Text>
          </View>
        )}
        {totalOrders > 0 && totalAppointments > 0 && (
          <View style={styles.insightRow}>
            <Ionicons name="pie-chart" size={18} color="#666" />
            <Text style={styles.insightText}>
              {totalOrders} orders, {totalAppointments} appointments
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  card: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  insightsContainer: {
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  insightValue: {
    color: '#000',
    fontWeight: '700',
  },
});
