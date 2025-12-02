import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/src/api/trpc';
import type { OrderStatus } from '@/src/components/features/OrderCard';
import { OrderTimeline } from '@/src/components/features/OrderTimeline';
import { OrderReceipt } from '@/src/components/features/OrderReceipt';
import { CollapsibleSection } from '@/src/components/features/CollapsibleSection';
import { useCartStore } from '@/src/store/cartStore';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const { addToCart, clearCart } = useCartStore();

  const { data: order, isLoading, refetch } = trpc.order.getOrderById.useQuery(
    { orderId: id || '' },
    {
      enabled: !!id,
      refetchInterval: 30000, // Poll every 30 seconds for status updates
      refetchIntervalInBackground: false, // Don't poll when app is in background
    }
  );

  const cancelOrderMutation = trpc.order.cancelOrder.useMutation();

  // Update last updated timestamp when order data changes
  useEffect(() => {
    if (order) {
      setLastUpdated(new Date());
    }
  }, [order]);

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getStatusConfig = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pending Confirmation',
          color: '#FF9500',
          icon: 'time-outline' as const,
          bg: '#FFF4E5',
          description: 'Waiting for provider to confirm your order',
        };
      case 'confirmed':
        return {
          label: 'Confirmed',
          color: '#007AFF',
          icon: 'checkmark-circle-outline' as const,
          bg: '#E5F3FF',
          description: 'Provider has confirmed your order',
        };
      case 'preparing':
        return {
          label: 'Preparing',
          color: '#5856D6',
          icon: 'restaurant-outline' as const,
          bg: '#EFEFF4',
          description: 'Your order is being prepared',
        };
      case 'ready':
        return {
          label: 'Ready for Pickup',
          color: '#34C759',
          icon: 'bag-check-outline' as const,
          bg: '#E8F8EC',
          description: 'Your order is ready!',
        };
      case 'completed':
        return {
          label: 'Completed',
          color: '#8E8E93',
          icon: 'checkmark-done-circle-outline' as const,
          bg: '#F2F2F7',
          description: 'Order has been completed',
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          color: '#FF3B30',
          icon: 'close-circle-outline' as const,
          bg: '#FFE5E5',
          description: 'This order has been cancelled',
        };
      default:
        return {
          label: status,
          color: '#666',
          icon: 'help-circle-outline' as const,
          bg: '#F0F0F0',
          description: '',
        };
    }
  };

  const handleCallPress = () => {
    if (order?.provider.contactNumber) {
      Linking.openURL(`tel:${order.provider.contactNumber}`);
    }
  };

  const handleDirectionsPress = () => {
    if (order?.provider.location) {
      const { coordinates } = order.provider.location;
      const url = `https://www.google.com/maps/dir/?api=1&destination=${coordinates[1]},${coordinates[0]}`;
      Linking.openURL(url);
    }
  };

  const handleChatPress = () => {
    if (order?.provider.userId) {
      // Navigate to messages tab with the provider's userId
      router.push(`/(tabs)/messages?userId=${order.provider.userId}`);
    }
  };

  const handleCancelOrder = () => {
    if (!order) return;

    if (order.status !== 'pending' && order.status !== 'confirmed') {
      Alert.alert(
        'Cannot Cancel',
        'This order cannot be cancelled at this stage.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setIsCancelling(true);
            try {
              await cancelOrderMutation.mutateAsync({ orderId: id || '' });
              await refetch();
              Alert.alert('Success', 'Order cancelled successfully', [{ text: 'OK' }]);
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to cancel order', [{ text: 'OK' }]);
            } finally {
              setIsCancelling(false);
            }
          },
        },
      ]
    );
  };

  const handleReorder = async () => {
    if (!order) return;

    setIsReordering(true);

    try {
      // Clear current cart first
      await clearCart();

      // Add all items from the order to cart
      for (const item of order.items) {
        await addToCart(
          {
            id: item.serviceId,
            name: item.serviceName,
            price: item.price,
            duration: 0, // Duration not stored in order items
            image: undefined,
          },
          order.provider.id,
          order.provider.businessName,
          item.quantity
        );
      }

      Alert.alert(
        'Items Added to Cart',
        `${order.items.length} item(s) from your previous order have been added to your cart.`,
        [
          {
            text: 'View Cart',
            onPress: () => router.push(`/shop/${order.provider.id}`),
          },
          { text: 'OK' },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', 'Failed to add items to cart. Please try again.', [{ text: 'OK' }]);
    } finally {
      setIsReordering(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
          <Text style={styles.errorText}>Order not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const statusConfig = getStatusConfig(order.status as OrderStatus);
  const canCancel = order.status === 'pending' || order.status === 'confirmed';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Order Details</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.refreshButton}>
            <Ionicons name="refresh" size={16} color="#3B82F6" />
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.headerRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Hero Section: Status + Timeline Combined */}
        <View style={styles.heroSection}>
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: statusConfig.color }]} />
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>

          {/* Integrated Timeline */}
          {order.status && (
            <OrderTimeline
              currentStatus={order.status}
              createdAt={order.createdAt}
              updatedAt={order.updatedAt}
              estimatedTime={order.status === 'ready' || order.status === 'preparing' ? '20 mins' : undefined}
            />
          )}

          <Text style={styles.statusDescription}>{statusConfig.description}</Text>
        </View>

        {/* Order Summary Card - Consolidated */}
        <View style={styles.section}>
          <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderLabel}>Order #{order.id.slice(-8).toUpperCase()}</Text>
              <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString()}</Text>
            </View>

            {/* Collapsible Items */}
            <CollapsibleSection
              title={`${order.items.length} item${order.items.length > 1 ? 's' : ''}`}
              icon="bag-outline"
              defaultExpanded={false}
            >
              {order.items.map((item, index) => (
                <View
                  key={item.serviceId}
                  style={[styles.itemRow, index < order.items.length - 1 && styles.itemRowBorder]}
                >
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.serviceName}</Text>
                    <Text style={styles.itemDetails}>
                      {formatPrice(item.price)} × {item.quantity}
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>{formatPrice(item.price * item.quantity)}</Text>
                </View>
              ))}
              {order.notes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Notes:</Text>
                  <Text style={styles.notesText}>{order.notes}</Text>
                </View>
              )}
            </CollapsibleSection>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(order.totalPrice)}</Text>
            </View>
          </View>
        </View>

        {/* Provider Card - At Bottom */}
        <View style={styles.section}>
          <View style={styles.providerCardNew}>
            <View style={styles.providerHeader}>
              <View style={styles.providerAvatar}>
                {order.provider.photos && order.provider.photos[0] ? (
                  <Text style={styles.avatarText}>{order.provider.businessName.charAt(0)}</Text>
                ) : (
                  <Ionicons name="storefront" size={28} color="#fff" />
                )}
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>{order.provider.businessName}</Text>
                <Text style={styles.providerAddress}>{order.provider.address}</Text>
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

        {/* Collapsible Receipt */}
        <View style={styles.section}>
          <CollapsibleSection
            title="View Receipt Details"
            icon="receipt-outline"
            defaultExpanded={false}
          >
            <OrderReceipt
              orderId={order.id}
              orderDate={order.createdAt}
              providerName={order.provider.businessName}
              providerAddress={order.provider.address}
              items={order.items}
              totalPrice={order.totalPrice}
              paymentStatus={order.paymentStatus}
              paymentMethod={order.paymentMethod}
              deliveryMethod={order.deliveryMethod}
              deliveryAddress={order.deliveryAddress}
              contactPhone={order.contactPhone}
            />
          </CollapsibleSection>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Buttons */}
      {(canCancel || order.status === 'completed') && (
        <View style={styles.bottomBar}>
          {canCancel ? (
            <TouchableOpacity
              style={[styles.cancelButton, isCancelling && styles.buttonDisabled]}
              onPress={handleCancelOrder}
              disabled={isCancelling}
            >
              {isCancelling ? (
                <ActivityIndicator color="#FF3B30" />
              ) : (
                <>
                  <Ionicons name="close-circle-outline" size={20} color="#FF3B30" />
                  <Text style={styles.cancelButtonText}>Cancel Order</Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.reorderButton, isReordering && styles.buttonDisabled]}
              onPress={handleReorder}
              disabled={isReordering}
            >
              {isReordering ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="refresh" size={20} color="#fff" />
                  <Text style={styles.reorderButtonText}>Reorder</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginTop: 16,
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#007AFF',
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
  backBtn: {
    width: 40,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  refreshText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
  headerRight: {
    width: 40,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  statusCard: {
    marginHorizontal: 16,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
  timelineContainer: {
    marginHorizontal: 16,
  },
  infoCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 15,
    color: '#666',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  providerCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  providerHeader: {
    marginBottom: 16,
  },
  providerInfo: {},
  providerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 6,
  },
  providerAddress: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  providerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonSecondary: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
  },
  actionButtonTextSecondary: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
  },
  itemsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  itemRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  notesCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  notesText: {
    fontSize: 15,
    color: '#000',
    lineHeight: 22,
  },
  summaryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#666',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  summaryTotal: {
    borderTopWidth: 2,
    borderTopColor: '#E5E5E5',
    paddingTop: 16,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: '#FFE5E5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButtonText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '700',
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  reorderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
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
  statusBadge: {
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
  statusText: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  orderCard: {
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
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  orderLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  orderDate: {
    fontSize: 14,
    color: '#6B7280',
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
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    marginTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#F3F4F6',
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
