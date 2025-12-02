import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

interface OrderItem {
  serviceId: string;
  serviceName: string;
  price: number;
  quantity: number;
}

interface OrderCardProps {
  id: string;
  provider: {
    id: string;
    businessName: string;
    address: string;
    photo?: string;
    contactNumber: string;
  };
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  hasReview?: boolean;
  onPress?: () => void;
  onReviewPress?: () => void;
}

export function OrderCard({ id, provider, items, totalPrice, status, createdAt, hasReview, onPress, onReviewPress }: OrderCardProps) {
  const router = useRouter();

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes <= 1 ? 'Just now' : `${minutes} mins ago`;
      }
      return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getStatusConfig = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return { label: 'Pending', color: '#FF9500', icon: 'time-outline' as const, bg: '#FFF4E5' };
      case 'confirmed':
        return { label: 'Confirmed', color: '#007AFF', icon: 'checkmark-circle-outline' as const, bg: '#E5F3FF' };
      case 'preparing':
        return { label: 'Preparing', color: '#5856D6', icon: 'restaurant-outline' as const, bg: '#EFEFF4' };
      case 'ready':
        return { label: 'Ready', color: '#34C759', icon: 'bag-check-outline' as const, bg: '#E8F8EC' };
      case 'completed':
        return { label: 'Completed', color: '#8E8E93', icon: 'checkmark-done-circle-outline' as const, bg: '#F2F2F7' };
      case 'cancelled':
        return { label: 'Cancelled', color: '#FF3B30', icon: 'close-circle-outline' as const, bg: '#FFE5E5' };
      default:
        return { label: status, color: '#666', icon: 'help-circle-outline' as const, bg: '#F0F0F0' };
    }
  };

  const statusConfig = getStatusConfig(status);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/order/${id}` as any);
    }
  };

  const handleCallPress = (e: any) => {
    e.stopPropagation();
    // Linking.openURL(`tel:${provider.contactNumber}`);
  };

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.providerInfo}>
          {provider.photo ? (
            <Image source={{ uri: provider.photo }} style={styles.providerImage} />
          ) : (
            <View style={[styles.providerImage, styles.providerImagePlaceholder]}>
              <Ionicons name="business" size={20} color="#666" />
            </View>
          )}
          <View style={styles.providerDetails}>
            <Text style={styles.providerName} numberOfLines={1}>
              {provider.businessName}
            </Text>
            <Text style={styles.orderDate}>{formatDate(createdAt)}</Text>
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

      <View style={styles.itemsSection}>
        <Text style={styles.itemsHeader}>
          {totalItems} {totalItems === 1 ? 'item' : 'items'}
        </Text>
        {items.slice(0, 2).map((item, index) => (
          <View key={item.serviceId} style={styles.itemRow}>
            <Text style={styles.itemName} numberOfLines={1}>
              {item.quantity}x {item.serviceName}
            </Text>
            <Text style={styles.itemPrice}>{formatPrice(item.price * item.quantity)}</Text>
          </View>
        ))}
        {items.length > 2 && (
          <Text style={styles.moreItems}>+{items.length - 2} more items</Text>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>{formatPrice(totalPrice)}</Text>
        </View>

        <View style={styles.actions}>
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
  orderDate: {
    fontSize: 12,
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
  itemsSection: {
    marginBottom: 10,
  },
  itemsHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  itemName: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    marginRight: 12,
    fontWeight: '500',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  moreItems: {
    fontSize: 12,
    color: '#3B82F6',
    marginTop: 4,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: -0.5,
  },
  actions: {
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
