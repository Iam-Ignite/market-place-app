import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ServiceWithProvider } from '@/src/types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 32;

interface ServiceCardProps {
  service: ServiceWithProvider;
  distance?: number;
  onPress: () => void;
}

export function ServiceCard({ service, distance, onPress }: ServiceCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDistance = (distance: number) => {
    if (distance < 1000) {
      return `${Math.round(distance)}m`;
    }
    return `${(distance / 1000).toFixed(1)}km`;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.95}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: service.photos[0] || 'https://via.placeholder.com/200' }}
          style={styles.serviceImage}
          resizeMode="cover"
        />
        <TouchableOpacity style={styles.bookmarkButton}>
          <Ionicons name="heart-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.serviceName} numberOfLines={2}>
          {service.serviceName}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.categoryText} numberOfLines={1}>{service.businessName}</Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FCD34D" />
            <Text style={styles.ratingText}>{service.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.priceDistanceRow}>
          <Text style={styles.priceText}>{formatPrice(service.price)}</Text>
          {distance !== undefined && (
            <>
              <Text style={styles.separator}>•</Text>
              <View style={styles.distanceContainer}>
                <Ionicons name="location-outline" size={12} color="#64748B" />
                <Text style={styles.distanceText}>{formatDistance(distance)}</Text>
              </View>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    width: (CARD_WIDTH - 16) / 2,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 140,
    backgroundColor: '#F1F5F9',
  },
  serviceImage: {
    width: '100%',
    height: '100%',
  },
  bookmarkButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    padding: 12,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    flex: 1,
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  priceDistanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3B82F6',
  },
  separator: {
    fontSize: 14,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
});
