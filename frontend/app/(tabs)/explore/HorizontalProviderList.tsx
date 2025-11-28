import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ServiceWithProvider } from '@/src/types';

const { width } = Dimensions.get('window');

interface HorizontalProviderListProps {
  services: ServiceWithProvider[];
  onServicePress: (service: ServiceWithProvider) => void;
  onScroll: (event: any) => void;
  calculateDistance?: (lat1: number, lon1: number, lat2: number, lon2: number) => number;
  userLocation?: { latitude: number; longitude: number } | null;
}

export function HorizontalProviderList({
  services,
  onServicePress,
  onScroll,
  calculateDistance,
  userLocation,
}: HorizontalProviderListProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <View style={styles.providerListContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        decelerationRate="fast"
        snapToInterval={width * 0.8 + 12}
        contentContainerStyle={styles.providerListContent}
      >
        {services.map((service) => {
          const distance =
            userLocation && calculateDistance
              ? calculateDistance(
                  userLocation.latitude,
                  userLocation.longitude,
                  service.latitude,
                  service.longitude
                )
              : undefined;

          return (
            <TouchableOpacity
              key={service.serviceId}
              style={styles.horizontalProviderCard}
              onPress={() => onServicePress(service)}
              activeOpacity={0.95}
            >
              <View style={styles.providerCardImageContainer}>
                <Image
                  source={{
                    uri: service.photos[0] || 'https://via.placeholder.com/200',
                  }}
                  style={styles.providerCardImage}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.providerCardContent}>
                <Text style={styles.providerCardTitle} numberOfLines={1}>
                  {service.serviceName}
                </Text>
                <Text style={styles.providerCardBusinessName} numberOfLines={1}>
                  {service.businessName}
                </Text>
                <Text style={styles.providerCardPrice}>{formatPrice(service.price)}</Text>
                <View style={styles.providerCardMetaRow}>
                  <View style={styles.providerCardRating}>
                    <Ionicons name="star" size={14} color="#FCD34D" />
                    <Text style={styles.providerCardRatingText}>
                      {service.rating.toFixed(1)}
                    </Text>
                  </View>
                  {distance && (
                    <>
                      <Text style={styles.providerCardSeparator}>•</Text>
                      <View style={styles.providerCardDistanceContainer}>
                        <Ionicons name="location-outline" size={12} color="#64748B" />
                        <Text style={styles.providerCardDistance}>
                          {distance < 1
                            ? `${Math.round(distance * 1000)}m`
                            : `${distance.toFixed(1)}km`}
                        </Text>
                      </View>
                    </>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  providerListContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 140,
  },
  providerListContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  horizontalProviderCard: {
    width: width * 0.8,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    flexDirection: 'row',
    height: 100,
  },
  providerCardImageContainer: {
    width: 120,
    height: 120,
    backgroundColor: '#F1F5F9',
  },
  providerCardImage: {
    width: '100%',
    height: '100%',
  },
  providerCardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  providerCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
    lineHeight: 20,
  },
  providerCardBusinessName: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 4, // Adjusted margin
  },
  providerCardPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 8, // Added margin
  },
  providerCardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  providerCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  providerCardRatingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  providerCardSeparator: {
    fontSize: 14,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  providerCardDistanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  providerCardDistance: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
});
