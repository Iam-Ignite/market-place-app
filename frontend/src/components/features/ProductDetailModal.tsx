import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface ProductDetailModalProps {
  visible: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    price: number;
    duration?: number;
    image?: string;
  } | null;
  providerName: string;
  isFoodBusiness: boolean;
  onAddToCart: (quantity: number) => void;
  currentCartQuantity: number;
}

export function ProductDetailModal({
  visible,
  onClose,
  product,
  providerName,
  isFoodBusiness,
  onAddToCart,
  currentCartQuantity,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const handleAddToCart = () => {
    onAddToCart(quantity);
    setQuantity(1);
    onClose();
  };

  const increaseQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decreaseQuantity = () => {
    setQuantity(prev => Math.max(1, prev - 1));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Product Image */}
            {product.image ? (
              <Image
                source={{ uri: product.image }}
                style={styles.modalImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.modalImagePlaceholder}>
                <Ionicons
                  name={isFoodBusiness ? "restaurant" : "cube"}
                  size={64}
                  color="#94A3B8"
                />
              </View>
            )}

            {/* Product Info */}
            <View style={styles.modalProductInfo}>
              <View style={styles.modalProviderBadge}>
                <Ionicons name="storefront" size={12} color="#3B82F6" />
                <Text style={styles.modalProviderName}>{providerName}</Text>
              </View>

              <Text style={styles.modalProductName}>{product.name}</Text>

              {isFoodBusiness && product.duration && (
                <View style={styles.modalPrepTimeRow}>
                  <Ionicons name="time-outline" size={16} color="#64748B" />
                  <Text style={styles.modalPrepTime}>
                    Prep time: {formatDuration(product.duration)}
                  </Text>
                </View>
              )}

              <Text style={styles.modalPrice}>{formatPrice(product.price)}</Text>

              {currentCartQuantity > 0 && (
                <View style={styles.modalInCartBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#34C759" />
                  <Text style={styles.modalInCartText}>
                    {currentCartQuantity} in cart
                  </Text>
                </View>
              )}

              {/* Description placeholder */}
              <View style={styles.modalDescriptionSection}>
                <Text style={styles.modalSectionTitle}>Description</Text>
                <Text style={styles.modalDescription}>
                  {isFoodBusiness
                    ? `Delicious ${product.name.toLowerCase()} prepared fresh to order.`
                    : `High-quality ${product.name.toLowerCase()} available for purchase.`
                  }
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Fixed Bottom Section */}
          <View style={styles.modalBottomSection}>
            <View style={styles.modalQuantityContainer}>
              <Text style={styles.modalQuantityLabel}>Quantity</Text>
              <View style={styles.modalQuantitySelector}>
                <TouchableOpacity
                  style={styles.modalQuantityBtn}
                  onPress={decreaseQuantity}
                >
                  <Ionicons name="remove" size={18} color="#3B82F6" />
                </TouchableOpacity>
                <Text style={styles.modalQuantityText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.modalQuantityBtn}
                  onPress={increaseQuantity}
                >
                  <Ionicons name="add" size={18} color="#3B82F6" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalAddButton}
              onPress={handleAddToCart}
            >
              <Ionicons name="cart" size={20} color="#fff" />
              <Text style={styles.modalAddButtonText}>
                Add to Cart • {formatPrice(product.price * quantity)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: {
    width: width,
    height: 240,
    backgroundColor: '#F1F5F9',
  },
  modalImagePlaceholder: {
    width: width,
    height: 240,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalProductInfo: {
    padding: 20,
    paddingBottom: 160,
  },
  modalProviderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  modalProviderName: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
  modalProductName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 10,
    lineHeight: 30,
  },
  modalPrepTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
  },
  modalPrepTime: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  modalPrice: {
    fontSize: 28,
    fontWeight: '800',
    color: '#3B82F6',
    marginBottom: 12,
  },
  modalInCartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  modalInCartText: {
    fontSize: 13,
    color: '#34C759',
    fontWeight: '700',
  },
  modalDescriptionSection: {
    marginTop: 8,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 10,
  },
  modalDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 22,
    fontWeight: '400',
  },
  modalBottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  modalQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalQuantityLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalQuantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalQuantityBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  modalQuantityText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1F2937',
    minWidth: 28,
    textAlign: 'center',
  },
  modalAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  modalAddButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
