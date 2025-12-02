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
  Share,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/src/api/trpc';
import { useLocationStore } from '@/src/store/locationStore';
import { useCartStore } from '@/src/store/cartStore';
import { useAuthStore } from '@/src/store/authStore';
import { calculateDistance } from '@/src/utils/distance';
import { CartButton } from '@/src/components/features/CartButton';
import { CartModal } from '@/src/components/features/CartModal';
import { AppointmentBookingModal } from '@/src/components/features/AppointmentBookingModal';

const { width } = Dimensions.get('window');

export default function ProviderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { location } = useLocationStore();
  const { user } = useAuthStore();

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [showCartModal, setShowCartModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { addItem } = useCartStore();
  const utils = trpc.useUtils();

  // Fetch provider details
  const { data: provider, isLoading } = trpc.provider.getById.useQuery(
    { id: id || '' },
    { enabled: !!id }
  );

  // Fetch reviews
  const { data: reviews = [] } = trpc.review.getByProvider.useQuery(
    { providerId: id || '', limit: 3, skip: 0 },
    { enabled: !!id }
  );

  // Check if favorited
  const { data: favoriteStatus } = trpc.favorite.check.useQuery(
    { providerId: id || '' },
    { enabled: !!id && !!user }
  );

  // Toggle favorite mutation
  const toggleFavoriteMutation = trpc.favorite.toggle.useMutation({
    onSuccess: () => {
      utils.favorite.check.invalidate({ providerId: id || '' });
    },
  });

  // Redirect to shop page if this is a business/shop service
  React.useEffect(() => {
    if (provider && provider.serviceType === 'shop') {
      router.replace(`/shop/${id}`);
    }
  }, [provider, id, router]);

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

  const handleFavoritePress = () => {
    if (!id) return;
    toggleFavoriteMutation.mutate({ providerId: id as string });
  };

  const handleSharePress = async () => {
    if (!provider) return;
    try {
      await Share.share({
        message: `Check out ${provider.businessName} on the app!`,
        title: provider.businessName,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleMessagePress = () => {
    if (!provider || !user) return;

    // Create room ID (sorted user IDs to ensure consistency)
    const roomId = [user.id, provider.owner.id].sort().join('_');

    // Navigate to chat screen
    router.push(`/chat/${roomId}?receiverId=${provider.owner.id}&receiverName=${provider.owner.name}`);
  };

  const handleBookService = (service: any) => {
    if (isShop) {
      // For shops, add to cart
      handleAddToCart(service);
    } else {
      // For personal services, show booking modal
      setSelectedService(service);
      setShowBookingModal(true);
    }
  };

  const handleAddToCart = async (service: any) => {
    if (!provider) return;

    await addItem(
      provider._id,
      provider.businessName,
      service.id,
      service.name,
      service.price
    );

    // Show a brief success feedback (optional)
    // You could add a toast notification here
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
          <Text style={styles.loadingText}>Loading provider details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!provider) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
          <Text style={styles.errorText}>Provider not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isShop = provider.serviceType === 'shop';
  const buttonText = isShop ? 'Add to Cart' : 'Book Now';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Details</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleFavoritePress}>
            <Ionicons
              name={favoriteStatus?.isFavorite ? "heart" : "heart-outline"}
              size={24}
              color={favoriteStatus?.isFavorite ? "#EF4444" : "#1F2937"}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handleSharePress}>
            <Ionicons name="share-outline" size={24} color="#1F2937" />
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
            {provider.photos.map((photo, index) => (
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

        {/* Provider Info */}
        <View style={styles.infoSection}>
          <View style={styles.titleRow}>
            <View style={styles.titleContent}>
              <Text style={styles.businessName}>{provider.businessName}</Text>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryIcon}>{provider.category.icon}</Text>
                <Text style={styles.categoryName}>{provider.category.name}</Text>
              </View>
            </View>
          </View>

          {/* Rating & Reviews */}
          <View style={styles.ratingRow}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={20} color="#FFD700" />
              <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
              <Text style={styles.reviewCount}>({provider.reviewCount} reviews)</Text>
            </View>
            {distance && (
              <View style={styles.distanceContainer}>
                <Ionicons name="location" size={16} color="#666" />
                <Text style={styles.distanceText}>{formatDistance(distance)}</Text>
              </View>
            )}
          </View>

          {/* Description */}
          <Text style={styles.description}>{provider.description}</Text>

          {/* Address */}
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={20} color="#3B82F6" />
            <Text style={styles.addressText}>{provider.address}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.messageButton} onPress={handleMessagePress}>
              <Ionicons name="chatbubble-outline" size={20} color="#fff" />
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.callButton} onPress={handleCallPress}>
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={styles.callButtonText}>Call</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.directionsButton} onPress={handleDirectionsPress}>
            <Ionicons name="navigate" size={20} color="#3B82F6" />
            <Text style={styles.directionsButtonText}>Get Directions</Text>
          </TouchableOpacity>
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

        {/* Services */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isShop ? 'Menu' : 'Services Offered'}
          </Text>
          {provider.services.map((service: any) => (
            <View key={service.id} style={styles.serviceCard}>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <View style={styles.serviceDetails}>
                  <Text style={styles.servicePrice}>{formatPrice(service.price)}</Text>
                  <Text style={styles.serviceDuration}>
                    <Ionicons name="time-outline" size={14} color="#666" />
                    {' '}{formatDuration(service.duration)}
                  </Text>
                </View>
              </View>
              {isShop && (
                <TouchableOpacity
                  style={styles.bookButton}
                  onPress={() => handleBookService(service)}
                >
                  <Text style={styles.bookButtonText}>{buttonText}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Reviews Section */}
        <View style={styles.section}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Reviews ({provider.reviewCount})</Text>
            {reviews.length > 0 && (
              <TouchableOpacity>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            )}
          </View>

          {reviews.length > 0 ? (
            reviews.map((review: any) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewerInfo}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerInitial}>
                        {review.customer.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.reviewerName}>{review.customer.name}</Text>
                      <View style={styles.reviewRating}>
                        {[...Array(5)].map((_, i) => (
                          <Ionicons
                            key={i}
                            name={i < review.rating ? "star" : "star-outline"}
                            size={14}
                            color="#FCD34D"
                          />
                        ))}
                      </View>
                    </View>
                  </View>
                  <Text style={styles.reviewDate}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                {review.comment && (
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                )}
                {review.response && (
                  <View style={styles.providerResponse}>
                    <Text style={styles.responseLabel}>Provider response:</Text>
                    <Text style={styles.responseText}>{review.response}</Text>
                  </View>
                )}
              </View>
            ))
          ) : (
            <View style={styles.reviewPlaceholder}>
              <Ionicons name="chatbox-outline" size={48} color="#CBD5E1" />
              <Text style={styles.placeholderText}>No reviews yet</Text>
              <Text style={styles.placeholderSubtext}>Be the first to review!</Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Booking Button for Personal Services */}
      {!isShop && provider.services.length > 0 && (
        <View style={styles.bottomBookingBar}>
          <TouchableOpacity
            style={styles.bottomBookButton}
            onPress={() => {
              // If only one service, book it directly
              if (provider.services.length === 1) {
                setSelectedService(provider.services[0]);
                setShowBookingModal(true);
              } else {
                // Show alert to select service
                Alert.alert(
                  'Select Service',
                  'Please select a service to book',
                  provider.services.map((service: any) => ({
                    text: `${service.name} - ${formatPrice(service.price)}`,
                    onPress: () => {
                      setSelectedService(service);
                      setShowBookingModal(true);
                    },
                  })).concat([{ text: 'Cancel', style: 'cancel' }])
                );
              }
            }}
          >
            <Ionicons name="calendar" size={20} color="#fff" />
            <Text style={styles.bottomBookButtonText}>Book Appointment</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Appointment Booking Modal for Personal Services */}
      {!isShop && selectedService && (
        <AppointmentBookingModal
          visible={showBookingModal}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedService(null);
          }}
          onSuccess={() => {
            setShowBookingModal(false);
            setSelectedService(null);
          }}
          providerId={provider._id}
          providerName={provider.businessName}
          service={{
            id: selectedService.id,
            name: selectedService.name,
            price: selectedService.price,
            duration: selectedService.duration,
          }}
        />
      )}

      {/* Cart Modal for Shops */}
      {isShop && (
        <>
          <CartModal visible={showCartModal} onClose={() => setShowCartModal(false)} />
          <CartButton onPress={() => setShowCartModal(true)} />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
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
    backgroundColor: '#3B82F6',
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageGalleryContainer: {
    position: 'relative',
  },
  imageGallery: {
    height: 300,
  },
  providerImage: {
    width: width,
    height: 300,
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
  infoSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContent: {
    flex: 1,
  },
  businessName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 6,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryName: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  reviewCount: {
    fontSize: 14,
    color: '#666',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    fontSize: 14,
    color: '#666',
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 20,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: '#3B82F6',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  messageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  messageButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  directionsButtonText: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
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
  serviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 6,
  },
  serviceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  servicePrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#3B82F6',
  },
  serviceDuration: {
    fontSize: 14,
    color: '#666',
  },
  bookButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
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
  reviewCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingVertical: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewerInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  reviewRating: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  reviewComment: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  providerResponse: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  responseLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  responseText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  bottomBookingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  bottomBookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  bottomBookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
