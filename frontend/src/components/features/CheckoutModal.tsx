import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCartStore } from '@/src/store/cartStore';
import { trpc } from '@/src/api/trpc';
import { NotificationService } from '@/src/services/notificationService';

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutModal({ visible, onClose, onSuccess }: CheckoutModalProps) {
  const router = useRouter();
  const { cart, clearCart, getTotalPrice } = useCartStore();
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delivery information
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [contactPhone, setContactPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [landmark, setLandmark] = useState('');

  const createOrderMutation = trpc.order.createOrder.useMutation();

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const handlePlaceOrder = async () => {
    if (!cart) return;

    // Validation
    if (!contactPhone.trim()) {
      Alert.alert('Missing Information', 'Please provide a contact phone number.');
      return;
    }

    if (deliveryMethod === 'delivery') {
      if (!street.trim() || !city.trim() || !state.trim()) {
        Alert.alert('Missing Information', 'Please provide complete delivery address.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const orderInput: any = {
        providerId: cart.providerId,
        items: cart.items.map((item) => ({
          serviceId: item.serviceId,
          quantity: item.quantity,
        })),
        notes: notes.trim() || undefined,
        deliveryMethod,
        contactPhone: contactPhone.trim(),
      };

      // Add delivery address if delivery method is selected
      if (deliveryMethod === 'delivery') {
        orderInput.deliveryAddress = {
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          landmark: landmark.trim() || undefined,
        };
      }

      console.log('=== CHECKOUT: Creating order ===');
      console.log('Order input:', orderInput);

      const result = await createOrderMutation.mutateAsync(orderInput);

      console.log('=== CHECKOUT: Order created successfully ===');
      console.log('Result:', result);
      console.log('Order ID:', result.orderId);
      console.log('Order ID type:', typeof result.orderId);
      console.log('Order ID length:', result.orderId?.length);

      // Send notification for order placed
      try {
        await NotificationService.notifyOrderPlaced(result.orderId, cart.providerName);
      } catch (notifError) {
        console.log('Failed to send notification:', notifError);
      }

      // Clear cart after successful order
      await clearCart();
      setNotes('');
      setContactPhone('');
      setStreet('');
      setCity('');
      setState('');
      setLandmark('');

      // Close modals
      onClose();
      onSuccess();

      // Small delay to ensure order is fully created
      await new Promise(resolve => setTimeout(resolve, 500));

      // Navigate to confirmation page with query param
      console.log('=== CHECKOUT: Navigating to confirmation ===');
      console.log('Navigation URL:', `/order/confirmation?id=${result.orderId}`);
      console.log('Order ID being passed:', result.orderId);
      router.push(`/order/confirmation?id=${result.orderId}`);
    } catch (error: any) {
      Alert.alert(
        'Order Failed',
        error.message || 'Failed to place order. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cart) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Review Order</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              disabled={isSubmitting}
            >
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Provider</Text>
              <Text style={styles.providerName}>{cart.providerName}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Items</Text>
              {cart.items.map((item, index) => (
                <View key={item.serviceId} style={styles.orderItem}>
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

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your phone number"
                placeholderTextColor="#999"
                value={contactPhone}
                onChangeText={setContactPhone}
                keyboardType="phone-pad"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Delivery Method</Text>
              <View style={styles.deliveryMethodContainer}>
                <TouchableOpacity
                  style={[
                    styles.deliveryMethodButton,
                    deliveryMethod === 'pickup' && styles.deliveryMethodButtonActive,
                  ]}
                  onPress={() => setDeliveryMethod('pickup')}
                  disabled={isSubmitting}
                >
                  <Ionicons
                    name="storefront"
                    size={24}
                    color={deliveryMethod === 'pickup' ? '#3B82F6' : '#666'}
                  />
                  <Text
                    style={[
                      styles.deliveryMethodText,
                      deliveryMethod === 'pickup' && styles.deliveryMethodTextActive,
                    ]}
                  >
                    Pickup
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.deliveryMethodButton,
                    deliveryMethod === 'delivery' && styles.deliveryMethodButtonActive,
                  ]}
                  onPress={() => setDeliveryMethod('delivery')}
                  disabled={isSubmitting}
                >
                  <Ionicons
                    name="bicycle"
                    size={24}
                    color={deliveryMethod === 'delivery' ? '#3B82F6' : '#666'}
                  />
                  <Text
                    style={[
                      styles.deliveryMethodText,
                      deliveryMethod === 'delivery' && styles.deliveryMethodTextActive,
                    ]}
                  >
                    Delivery
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {deliveryMethod === 'delivery' && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Delivery Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Street address"
                  placeholderTextColor="#999"
                  value={street}
                  onChangeText={setStreet}
                  editable={!isSubmitting}
                />
                <View style={styles.rowInputs}>
                  <TextInput
                    style={[styles.input, styles.halfInput]}
                    placeholder="City"
                    placeholderTextColor="#999"
                    value={city}
                    onChangeText={setCity}
                    editable={!isSubmitting}
                  />
                  <TextInput
                    style={[styles.input, styles.halfInput]}
                    placeholder="State"
                    placeholderTextColor="#999"
                    value={state}
                    onChangeText={setState}
                    editable={!isSubmitting}
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Landmark (Optional)"
                  placeholderTextColor="#999"
                  value={landmark}
                  onChangeText={setLandmark}
                  editable={!isSubmitting}
                />
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Special Instructions (Optional)</Text>
              <TextInput
                style={styles.notesInput}
                placeholder="Add any special requests or notes..."
                placeholderTextColor="#999"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.section}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalValue}>{formatPrice(getTotalPrice())}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.placeOrderButton, isSubmitting && styles.buttonDisabled]}
              onPress={handlePlaceOrder}
              activeOpacity={0.8}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.placeOrderButtonText}>Placing Order...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color="#fff" />
                  <Text style={styles.placeOrderButtonText}>
                    Place Order • {formatPrice(getTotalPrice())}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    maxHeight: 500,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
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
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#000',
    marginTop: 8,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  deliveryMethodContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  deliveryMethodButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 8,
  },
  deliveryMethodButtonActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  deliveryMethodText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  deliveryMethodTextActive: {
    color: '#3B82F6',
  },
  notesInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: '#000',
    minHeight: 100,
    marginTop: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#007AFF',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  placeOrderButton: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonDisabled: {
    backgroundColor: '#A8E6B8',
  },
  placeOrderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
