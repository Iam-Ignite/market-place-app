import React from 'react';
import { View, Text, StyleSheet, Share, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface OrderItem {
  serviceId: string;
  serviceName: string;
  price: number;
  quantity: number;
}

interface OrderReceiptProps {
  orderId: string;
  orderDate: string;
  providerName: string;
  providerAddress: string;
  items: OrderItem[];
  totalPrice: number;
  paymentStatus?: string;
  paymentMethod?: string;
  deliveryMethod?: string;
  deliveryAddress?: {
    street: string;
    city: string;
    state: string;
    landmark?: string;
  };
  contactPhone?: string;
}

export function OrderReceipt({
  orderId,
  orderDate,
  providerName,
  providerAddress,
  items,
  totalPrice,
  paymentStatus,
  paymentMethod,
  deliveryMethod,
  deliveryAddress,
  contactPhone,
}: OrderReceiptProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const generateReceiptText = () => {
    let receipt = `
═══════════════════════════════
       ORDER RECEIPT
═══════════════════════════════

Order ID: #${orderId.slice(-8).toUpperCase()}
Date: ${formatDateTime(orderDate)}

PROVIDER
${providerName}
${providerAddress}

${contactPhone ? `Contact: ${contactPhone}\n` : ''}
───────────────────────────────
ORDER ITEMS
───────────────────────────────
`;

    items.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      receipt += `\n${item.serviceName}\n`;
      receipt += `${formatPrice(item.price)} × ${item.quantity} = ${formatPrice(itemTotal)}\n`;
    });

    receipt += `
───────────────────────────────
TOTAL: ${formatPrice(totalPrice)}
───────────────────────────────
`;

    if (deliveryMethod) {
      receipt += `\nDelivery Method: ${deliveryMethod === 'delivery' ? 'Delivery' : 'Pickup'}\n`;
      if (deliveryMethod === 'delivery' && deliveryAddress) {
        receipt += `\nDelivery Address:\n${deliveryAddress.street}\n${deliveryAddress.city}, ${deliveryAddress.state}\n`;
        if (deliveryAddress.landmark) {
          receipt += `Landmark: ${deliveryAddress.landmark}\n`;
        }
      }
    }

    if (paymentStatus) {
      receipt += `\nPayment Status: ${paymentStatus.toUpperCase()}\n`;
    }

    if (paymentMethod) {
      receipt += `Payment Method: ${paymentMethod.replace('_', ' ').toUpperCase()}\n`;
    }

    receipt += `
───────────────────────────────
Thank you for your order!
═══════════════════════════════
`;

    return receipt;
  };

  const handleShare = async () => {
    try {
      const receiptText = generateReceiptText();
      const result = await Share.share({
        message: receiptText,
        title: `Order Receipt #${orderId.slice(-8).toUpperCase()}`,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type
        } else {
          // Shared
        }
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to share receipt', [{ text: 'OK' }]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.receiptCard}>
        {/* Header */}
        <View style={styles.receiptHeader}>
          <Ionicons name="receipt-outline" size={32} color="#3B82F6" />
          <Text style={styles.receiptTitle}>Order Receipt</Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Order ID and Date */}
        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue}>#{orderId.slice(-8).toUpperCase()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date</Text>
            <Text style={styles.infoValue}>{formatDateTime(orderDate)}</Text>
          </View>
        </View>

        {/* Provider */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Provider</Text>
          <Text style={styles.providerName}>{providerName}</Text>
          <Text style={styles.providerAddress}>{providerAddress}</Text>
        </View>

        {/* Items */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Items</Text>
          {items.map((item, index) => (
            <View key={item.serviceId} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.serviceName}</Text>
                <Text style={styles.itemDetails}>
                  {formatPrice(item.price)} × {item.quantity}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                {formatPrice(item.price * item.quantity)}
              </Text>
            </View>
          ))}
        </View>

        {/* Delivery Info */}
        {deliveryMethod && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Delivery</Text>
            <Text style={styles.deliveryMethod}>
              {deliveryMethod === 'delivery' ? 'Delivery' : 'Pickup'}
            </Text>
            {deliveryMethod === 'delivery' && deliveryAddress && (
              <View style={styles.addressBox}>
                <Text style={styles.addressText}>{deliveryAddress.street}</Text>
                <Text style={styles.addressText}>
                  {deliveryAddress.city}, {deliveryAddress.state}
                </Text>
                {deliveryAddress.landmark && (
                  <Text style={styles.addressText}>
                    Landmark: {deliveryAddress.landmark}
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* Payment Info */}
        {(paymentStatus || paymentMethod) && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Payment</Text>
            {paymentStatus && (
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Status</Text>
                <View
                  style={[
                    styles.statusBadge,
                    paymentStatus === 'paid' && styles.statusBadgePaid,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      paymentStatus === 'paid' && styles.statusTextPaid,
                    ]}
                  >
                    {paymentStatus.toUpperCase()}
                  </Text>
                </View>
              </View>
            )}
            {paymentMethod && (
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Method</Text>
                <Text style={styles.paymentValue}>
                  {paymentMethod.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Total */}
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
        </View>

        {/* Share Button */}
        <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.8}>
          <Ionicons name="share-outline" size={20} color="#3B82F6" />
          <Text style={styles.shareButtonText}>Share Receipt</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginHorizontal: 16,
  },
  receiptCard: {
    padding: 20,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 16,
  },
  infoSection: {
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  providerAddress: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 13,
    color: '#64748B',
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  deliveryMethod: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  addressBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  addressText: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  paymentLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  paymentValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FEF3C7',
  },
  statusBadgePaid: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  statusTextPaid: {
    color: '#065F46',
  },
  totalSection: {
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
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#3B82F6',
  },
  shareButtonText: {
    color: '#3B82F6',
    fontSize: 15,
    fontWeight: '700',
  },
});
