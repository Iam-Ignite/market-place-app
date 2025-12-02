import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Linking,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/src/api/trpc';
import { useLocationStore } from '@/src/store/locationStore';
import { useCartStore } from '@/src/store/cartStore';
import { calculateDistance } from '@/src/utils/distance';
import { CartButton } from '@/src/components/features/CartButton';
import { CartModal } from '@/src/components/features/CartModal';
import { ProductDetailModal } from '@/src/components/features/ProductDetailModal';

const { width } = Dimensions.get('window');

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  duration?: number;
}

export default function ShopDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { location } = useLocationStore();

  const [showCartModal, setShowCartModal] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const { addItem, items: cartItems } = useCartStore();

  // Fetch provider details
  const { data: provider, isLoading } = trpc.provider.getById.useQuery(
    { id: id || '' },
    { enabled: !!id }
  );

  const distance = location && provider
    ? calculateDistance(location.latitude, location.longitude, provider.latitude, provider.longitude)
    : undefined;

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

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)}m away`;
    return `${(meters / 1000).toFixed(1)}km away`;
  };

  const handleCallPress = () => {
    if (provider?.contactNumber) {
      Linking.openURL(`tel:${provider.contactNumber}`);
    }
  };

  const handleDirectionsPress = () => {
    if (provider) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${provider.latitude},${provider.longitude}`;
      Linking.openURL(url);
    }
  };

  const getItemQuantityInCart = (serviceId: string) => {
    const cartItem = cartItems.find(item => item.serviceId === serviceId);
    return cartItem?.quantity || 0;
  };

  const handleAddToCart = async (service: any) => {
    if (!provider) return;

    const currentQuantity = quantities[service.id] || 1;

    await addItem(
      provider.id,
      provider.businessName,
      service.id,
      service.name,
      service.price,
      currentQuantity
    );

    // Reset quantity selector for this item
    setQuantities(prev => ({ ...prev, [service.id]: 1 }));
  };

  const handleQuickAdd = async (service: any) => {
    if (!provider) return;

    await addItem(
      provider.id,
      provider.businessName,
      service.id,
      service.name,
      service.price,
      1
    );
  };

  const handleProductPress = (service: any) => {
    setSelectedProduct(service);
    setProductModalVisible(true);
  };

  const handleModalAddToCart = async (quantity: number) => {
    if (!provider || !selectedProduct) return;

    await addItem(
      provider.id,
      provider.businessName,
      selectedProduct.id,
      selectedProduct.name,
      selectedProduct.price,
      quantity
    );
  };

  const increaseQuantity = (serviceId: string) => {
    setQuantities(prev => ({
      ...prev,
      [serviceId]: (prev[serviceId] || 1) + 1
    }));
  };

  const decreaseQuantity = (serviceId: string) => {
    setQuantities(prev => ({
      ...prev,
      [serviceId]: Math.max(1, (prev[serviceId] || 1) - 1)
    }));
  };

  const getDayName = (day: string) => {
    const days: Record<string, string> = {
      monday: 'Mon',
      tuesday: 'Tue',
      wednesday: 'Wed',
      thursday: 'Thu',
      friday: 'Fri',
      saturday: 'Sat',
      sunday: 'Sun',
    };
    return days[day] || day;
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading shop details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!provider) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
          <Text style={styles.errorText}>Shop not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Determine if this is a food business or product business
  const isFoodBusiness = provider.category.name.toLowerCase().includes('food') ||
                         provider.category.name.toLowerCase().includes('restaurant') ||
                         provider.category.name.toLowerCase().includes('cafe');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <View style={styles.backBtnCircle}>
            <Ionicons name="arrow-back" size={24} color="#3B82F6" />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isFoodBusiness ? '🍽️ Menu' : '🛍️ Products'}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => setShowCartModal(true)}
          >
            <View style={styles.cartBtnCircle}>
              <Ionicons name="cart" size={22} color="#3B82F6" />
              {cartItems.length > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn}>
            <View style={styles.shareBtnCircle}>
              <Ionicons name="share-social" size={20} color="#3B82F6" />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageGalleryContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.imageGallery}
            onScroll={(event) => {
              const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
              setCurrentImageIndex(slideIndex);
            }}
            scrollEventThrottle={16}
          >
            {provider.photos.map((photo: string, index: number) => (
              <Image
                key={index}
                source={{ uri: photo }}
                style={styles.providerImage}
                resizeMode="cover"
              />
            ))}
          </ScrollView>

          {/* Pagination Dots */}
          {provider.photos.length > 1 && (
            <View style={styles.paginationDots}>
              {provider.photos.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentImageIndex ? styles.activeDot : styles.inactiveDot
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Shop Info Header */}
        <View style={styles.shopHeader}>
          <View style={styles.shopHeaderContent}>
            <Text style={styles.businessName}>{provider.businessName}</Text>
            <View style={styles.shopMetaRow}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryIcon}>{provider.category.icon}</Text>
                <Text style={styles.categoryName}>{provider.category.name}</Text>
              </View>
              {distance && (
                <View style={styles.distanceContainer}>
                  <Ionicons name="location" size={16} color="#666" />
                  <Text style={styles.distanceText}>{formatDistance(distance)}</Text>
                </View>
              )}
            </View>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={18} color="#FFD700" />
              <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
              <Text style={styles.reviewCount}>({provider.reviewCount})</Text>
              {isFoodBusiness && (
                <>
                  <Text style={styles.separator}>•</Text>
                  <Ionicons name="time-outline" size={16} color="#666" />
                  <Text style={styles.deliveryTime}>30-45 min</Text>
                </>
              )}
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickActionBtn} onPress={handleCallPress}>
              <Ionicons name="call" size={20} color="#3B82F6" />
              <Text style={styles.quickActionText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionBtn} onPress={handleDirectionsPress}>
              <Ionicons name="navigate" size={20} color="#3B82F6" />
              <Text style={styles.quickActionText}>Directions</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        {provider.description && (
          <View style={styles.descriptionSection}>
            <Text style={styles.description}>{provider.description}</Text>
          </View>
        )}

        {/* Items/Products Section */}
        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>
            {isFoodBusiness ? 'Menu Items' : 'Available Products'}
          </Text>
          <FlatList
            data={provider.services}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.gridRow}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item: service }) => {
              const quantityInCart = getItemQuantityInCart(service.id);
              const selectedQuantity = quantities[service.id] || 1;

              return (
                <View style={styles.gridItemCard}>
                  <TouchableOpacity
                    onPress={() => handleProductPress(service)}
                    activeOpacity={0.9}
                  >
                    {/* Product Image */}
                    <View style={styles.productImageContainer}>
                      {service.image ? (
                        <Image
                          source={{ uri: service.image }}
                          style={styles.productImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.productImagePlaceholder}>
                          <Ionicons
                            name={isFoodBusiness ? "restaurant" : "cube"}
                            size={40}
                            color="#94A3B8"
                          />
                        </View>
                      )}

                      {/* Heart/Favorite Icon */}
                      <TouchableOpacity style={styles.heartButton}>
                        <Ionicons name="heart-outline" size={16} color="#64748B" />
                      </TouchableOpacity>

                      {/* In Cart Badge */}
                      {quantityInCart > 0 && (
                        <View style={styles.gridInCartBadge}>
                          <Ionicons name="checkmark-circle" size={11} color="#fff" />
                          <Text style={styles.gridInCartText}>{quantityInCart}</Text>
                        </View>
                      )}
                    </View>

                    {/* Product Info */}
                    <View style={styles.gridItemInfo}>
                      <Text style={styles.gridItemName} numberOfLines={1}>{service.name}</Text>
                      <Text style={styles.gridItemDescription} numberOfLines={1}>
                        {isFoodBusiness && service.duration
                          ? `${formatDuration(service.duration)} • ${provider.category.name}`
                          : provider.category.name}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {/* Price and Action Button Row */}
                  <View style={styles.priceActionRow}>
                    <Text style={styles.gridItemPrice}>{formatPrice(service.price)}</Text>

                    {quantityInCart === 0 ? (
                      <TouchableOpacity
                        style={styles.circularAddButton}
                        onPress={() => handleQuickAdd(service)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="add" size={18} color="#fff" />
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.inlineQuantitySelector}>
                        <TouchableOpacity
                          style={styles.circularQuantityBtn}
                          onPress={() => {
                            const cartItem = cartItems.find(item => item.serviceId === service.id);
                            if (cartItem && cartItem.quantity > 1) {
                              useCartStore.getState().updateQuantity(service.id, cartItem.quantity - 1);
                            } else {
                              useCartStore.getState().removeItem(service.id);
                            }
                          }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="remove" size={14} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.inlineQuantityText}>{quantityInCart}</Text>
                        <TouchableOpacity
                          style={styles.circularQuantityBtn}
                          onPress={() => {
                            const cartItem = cartItems.find(item => item.serviceId === service.id);
                            if (cartItem) {
                              useCartStore.getState().updateQuantity(service.id, cartItem.quantity + 1);
                            }
                          }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="add" size={14} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              );
            }}
          />
        </View>

        {/* Opening Hours */}
        {provider.openingHours && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Opening Hours</Text>
            <View style={styles.hoursContainer}>
              {Object.entries(provider.openingHours).map(([day, hours]: [string, any]) => (
                <View key={day} style={styles.hourRow}>
                  <Text style={styles.dayName}>{getDayName(day)}</Text>
                  <Text style={styles.hourTime}>
                    {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Reviews Section */}
        <View style={styles.section}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Customer Reviews</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.reviewPlaceholder}>
            <Ionicons name="chatbox-outline" size={48} color="#ccc" />
            <Text style={styles.placeholderText}>No reviews yet</Text>
            <Text style={styles.placeholderSubtext}>Be the first to review!</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Cart Modal */}
      <CartModal visible={showCartModal} onClose={() => setShowCartModal(false)} />
      <CartButton onPress={() => setShowCartModal(true)} />

      {/* Product Detail Modal */}
      <ProductDetailModal
        visible={productModalVisible}
        onClose={() => {
          setProductModalVisible(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
        providerName={provider?.businessName || ''}
        isFoodBusiness={isFoodBusiness}
        onAddToCart={handleModalAddToCart}
        currentCartQuantity={selectedProduct ? getItemQuantityInCart(selectedProduct.id) : 0}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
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
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    marginTop: 16,
  },
  backButton: {
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 32,
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
  },
  backBtn: {
    zIndex: 10,
  },
  backBtnCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: 0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cartBtn: {
    position: 'relative',
  },
  cartBtnCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  shareBtn: {},
  shareBtnCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageGalleryContainer: {
    position: 'relative',
  },
  imageGallery: {
    height: 280,
    marginBottom: 0,
  },
  providerImage: {
    width: width,
    height: 280,
    backgroundColor: '#E5E5EA',
  },
  paginationDots: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    backgroundColor: '#3B82F6',
    width: 24,
  },
  inactiveDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  shopHeader: {
    backgroundColor: '#fff',
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 20,
    marginBottom: 16,
    borderRadius: 0,
  },
  shopHeaderContent: {
    marginBottom: 18,
  },
  businessName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  shopMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    gap: 6,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryName: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '700',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  distanceText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  reviewCount: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  separator: {
    fontSize: 16,
    color: '#D1D1D6',
    marginHorizontal: 6,
  },
  deliveryTime: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 4,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionText: {
    color: '#3B82F6',
    fontSize: 15,
    fontWeight: '700',
  },
  descriptionSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: '#3A3A3C',
    lineHeight: 24,
    fontWeight: '500',
  },
  itemsSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 16,
    borderRadius: 0,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  itemCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
    paddingVertical: 20,
  },
  itemContent: {
    gap: 14,
  },
  itemInfo: {
    gap: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    lineHeight: 24,
  },
  prepTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  prepTime: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  itemPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: '#3B82F6',
  },
  itemActions: {
    gap: 12,
  },
  inCartIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  inCartText: {
    fontSize: 13,
    color: '#34C759',
    fontWeight: '700',
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 6,
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderColor: '#3B82F620',
  },
  quantityBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C1E',
    minWidth: 28,
    textAlign: 'center',
  },
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addToCartText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  // Grid Layout Styles
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gridItemCard: {
    width: (width - 56) / 2, // Account for padding and gap
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  productImageContainer: {
    width: '100%',
    height: 170,
    position: 'relative',
    backgroundColor: '#F1F5F9',
  },
  productImage: {
    width: '100%',
    height: 170,
    backgroundColor: '#F1F5F9',
  },
  productImagePlaceholder: {
    width: '100%',
    height: 170,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  gridInCartBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#34C759',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  gridInCartText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  gridItemInfo: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 3,
  },
  gridItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: 18,
  },
  gridItemDescription: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
    lineHeight: 15,
  },
  priceActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  gridItemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  circularAddButton: {
    width: 30,
    height: 30,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  inlineQuantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  circularQuantityBtn: {
    width: 25,
    height: 25,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  inlineQuantityText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
    minWidth: 20,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 12,
  },
  hoursContainer: {
    gap: 12,
  },
  hourRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayName: {
    fontSize: 15,
    color: '#000',
    fontWeight: '600',
    width: 60,
  },
  hourTime: {
    fontSize: 15,
    color: '#666',
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
  },
  reviewPlaceholder: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 12,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
  },
});
