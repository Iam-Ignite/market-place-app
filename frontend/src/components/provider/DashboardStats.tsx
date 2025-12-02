import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DashboardStatsProps {
  period: 'today' | '7days' | '30days';
  totalOrders: number;
  totalOrderValue: number;
  orderedItems: number;
  avgOrderValue: number;
  ordersChange: number;
  valueChange: number;
  avgValueChange: number;
  orderedItemsChange: number;
  onPeriodChange: (period: 'today' | '7days' | '30days') => void;
}

export function DashboardStats({
  period,
  totalOrders,
  totalOrderValue,
  orderedItems,
  avgOrderValue,
  ordersChange,
  valueChange,
  avgValueChange,
  orderedItemsChange,
  onPeriodChange,
}: DashboardStatsProps) {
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
      {/* Period Selector Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.periodTabsContainer}
      >
        <TouchableOpacity
          style={[styles.periodTab, period === 'today' && styles.periodTabActive]}
          onPress={() => onPeriodChange('today')}
        >
          <Text style={[styles.periodTabText, period === 'today' && styles.periodTabTextActive]}>
            Today
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodTab, period === '7days' && styles.periodTabActive]}
          onPress={() => onPeriodChange('7days')}
        >
          <Text style={[styles.periodTabText, period === '7days' && styles.periodTabTextActive]}>
            7 days
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodTab, period === '30days' && styles.periodTabActive]}
          onPress={() => onPeriodChange('30days')}
        >
          <Text style={[styles.periodTabText, period === '30days' && styles.periodTabTextActive]}>
            30 days
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {/* Orders Count Card */}
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="receipt-outline" size={20} color="#9CA3AF" />
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statValueContainer}>
            <Text style={styles.statValue}>{totalOrders}</Text>
            <Ionicons
              name={ordersChange >= 0 ? 'trending-up' : 'trending-down'}
              size={20}
              color="#3B82F6"
            />
          </View>
          <View style={styles.statFooter}>
            <Text style={[styles.changeText, ordersChange >= 0 ? styles.positive : styles.negative]}>
              {ordersChange >= 0 ? '↑ ' : '↓ '}
              {formatPercentage(ordersChange)}
            </Text>
            <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
          </View>
        </View>

        {/* Ordered Items Card */}
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="diamond-outline" size={20} color="#9CA3AF" />
            <Text style={styles.statLabel}>Ordered Items</Text>
          </View>
          <View style={styles.statValueContainer}>
            <Text style={styles.statValue}>{orderedItems}</Text>
            <Ionicons
              name={orderedItemsChange >= 0 ? 'trending-up' : 'trending-down'}
              size={20}
              color="#3B82F6"
            />
          </View>
          <View style={styles.statFooter}>
            <Text style={[styles.changeText, orderedItemsChange >= 0 ? styles.positive : styles.negative]}>
              {orderedItemsChange >= 0 ? '↑ ' : '↓ '}
              {formatPercentage(orderedItemsChange)}
            </Text>
            <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
          </View>
        </View>

        {/* Average Order Value Card */}
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="calculator-outline" size={20} color="#9CA3AF" />
            <Text style={styles.statLabel}>Avg. Order Value</Text>
          </View>
          <View style={styles.statValueContainer}>
            <Text style={styles.statValue}>{formatCurrency(avgOrderValue)}</Text>
            <Ionicons
              name={avgValueChange >= 0 ? 'trending-up' : 'trending-down'}
              size={20}
              color="#3B82F6"
            />
          </View>
          <View style={styles.statFooter}>
            <Text style={[styles.changeText, avgValueChange >= 0 ? styles.positive : styles.negative]}>
              {avgValueChange >= 0 ? '↑ ' : '↓ '}
              {formatPercentage(avgValueChange)}
            </Text>
            <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
          </View>
        </View>

        {/* Total Order Value Card */}
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="wallet-outline" size={20} color="#9CA3AF" />
            <Text style={styles.statLabel}>Total Order Value</Text>
          </View>
          <View style={styles.statValueContainer}>
            <Text style={styles.statValue}>{formatCurrency(totalOrderValue)}</Text>
            <Ionicons
              name={valueChange >= 0 ? 'trending-up' : 'trending-down'}
              size={20}
              color="#3B82F6"
            />
          </View>
          <View style={styles.statFooter}>
            <Text style={[styles.changeText, valueChange >= 0 ? styles.positive : styles.negative]}>
              {valueChange >= 0 ? '↑ ' : '↓ '}
              {formatPercentage(valueChange)}
            </Text>
            <Text style={styles.comparisonText}>{getComparisonText(period)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  periodTabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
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
});
