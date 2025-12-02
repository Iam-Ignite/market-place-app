import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/src/api/trpc';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function OrderConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  console.log('=== ORDER CONFIRMATION PAGE ===');
  console.log('OrderConfirmation - orderId received:', id);
  console.log('OrderConfirmation - orderId type:', typeof id);
  console.log('OrderConfirmation - orderId length:', id?.length);
  console.log('OrderConfirmation - orderId is truthy:', !!id);

  const { data: order, isLoading, error } = trpc.order.getOrderById.useQuery(
    { orderId: id || '' },
    {
      enabled: !!id,
      retry: 3,
      retryDelay: 1000,
    }
  );

  console.log('OrderConfirmation - order data:', order);
  console.log('OrderConfirmation - isLoading:', isLoading);
  console.log('OrderConfirmation - error:', error);
  console.log('OrderConfirmation - error message:', error?.message);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </SafeAreaView>
    );
  }

  if (!order && !isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text style={styles.errorText}>
            {error ? 'Order Not Found' : 'Unable to Load Order'}
          </Text>
          {error && (
            <>
              <Text style={styles.errorDetails}>
                {error.message || 'Failed to load order details'}
              </Text>
              <Text style={styles.debugInfo}>
                Order ID: {id || '(missing)'}
              </Text>
            </>
          )}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push('/(tabs)/bookings')}
          >
            <Text style={styles.backButtonText}>View My Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.backButton, styles.secondaryButton]}
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={[styles.backButtonText, styles.secondaryButtonText]}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Success Icon */}
        <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.successIconContainer}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark-circle" size={80} color="#34C759" />
          </View>
        </Animated.View>

        {/* Success Message */}
        <Animated.View entering={FadeInUp.delay(200).duration(600)} style={styles.messageContainer}>
          <Text style={styles.successTitle}>Order Placed Successfully!</Text>
          <Text style={styles.successSubtitle}>
            Your order has been confirmed and is being processed
          </Text>
        </Animated.View>

        {/* Order Summary */}
        <Animated.View entering={FadeInUp.delay(400).duration(600)} style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="receipt-outline" size={24} color="#3B82F6" />
            <Text style={styles.cardTitle}>Order Summary</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue}>#{order.id.slice(-8).toUpperCase()}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Provider</Text>
            <Text style={styles.infoValue}>{order.provider.businessName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Total Items</Text>
            <Text style={styles.infoValue}>{order.items.length}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Delivery Method</Text>
            <Text style={styles.infoValue}>
              {order.deliveryMethod === 'delivery' ? 'Delivery' : 'Pickup'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>{formatPrice(order.totalPrice)}</Text>
          </View>

          {order.paymentStatus && (
            <View style={[styles.statusBadge, styles.paymentStatusBadge]}>
              <Ionicons
                name={order.paymentStatus === 'paid' ? 'checkmark-circle' : 'time-outline'}
                size={16}
                color={order.paymentStatus === 'paid' ? '#34C759' : '#FF9500'}
              />
              <Text style={[
                styles.statusText,
                order.paymentStatus === 'paid' ? styles.paidText : styles.pendingText
              ]}>
                Payment {order.paymentStatus === 'paid' ? 'Completed' : 'Pending'}
              </Text>
            </View>
          )}
        </Animated.View>

        {/* Estimated Time */}
        <Animated.View entering={FadeInUp.delay(600).duration(600)} style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="time-outline" size={24} color="#3B82F6" />
            <Text style={styles.cardTitle}>Estimated Time</Text>
          </View>
          <Text style={styles.estimateText}>
            {order.deliveryMethod === 'delivery' ? '45-60 minutes' : '20-30 minutes'}
          </Text>
          <Text style={styles.estimateSubtext}>
            You'll receive a notification when your order status changes
          </Text>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View entering={FadeInUp.delay(800).duration(600)} style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push(`/order/${order.id}`)}
            activeOpacity={0.8}
          >
            <Ionicons name="eye-outline" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Track Order</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.8}
          >
            <Ionicons name="home-outline" size={20} color="#3B82F6" />
            <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tertiaryButton}
            onPress={() => router.push('/(tabs)/bookings')}
            activeOpacity={0.8}
          >
            <Text style={styles.tertiaryButtonText}>View All Orders</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  errorDetails: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
  },
  debugInfo: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 8,
    fontFamily: 'monospace',
  },
  successIconContainer: {
    alignItems: 'center',
    marginVertical: 32,
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoLabel: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#3B82F6',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  paymentStatusBadge: {
    backgroundColor: '#F1F5F9',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  paidText: {
    color: '#34C759',
  },
  pendingText: {
    color: '#FF9500',
  },
  estimateText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#3B82F6',
    marginBottom: 8,
  },
  estimateSubtext: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  secondaryButtonText: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '700',
  },
  tertiaryButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  tertiaryButtonText: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '600',
  },
});
