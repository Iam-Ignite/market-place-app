import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ServiceWithProvider } from '@/src/types';

interface ProviderDetailCardProps {
  provider: ServiceWithProvider;
  onClose: () => void;
  onViewDetails: () => void;
}

export function ProviderDetailCard({
  provider,
  onClose,
  onViewDetails,
}: ProviderDetailCardProps) {
  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        <TouchableOpacity style={styles.cardClose} onPress={onClose}>
          <Ionicons name="close" size={20} color="#666" />
        </TouchableOpacity>

        <View style={styles.cardHeader}>
          <View style={styles.cardIconContainer}>
            <Text style={styles.cardIcon}>{provider.category.icon}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {provider.businessName}
            </Text>
            <View style={styles.cardRating}>
              <Ionicons name="star" size={14} color="#FFD700" />
              <Text style={styles.cardRatingText}>
                {provider.rating.toFixed(1)}
              </Text>
              <Text style={styles.cardReviewCount}>
                ({provider.reviewCount})
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.cardCategory}>{provider.category.name}</Text>
        <Text style={styles.cardAddress} numberOfLines={2}>
          {provider.address}
        </Text>

        <View style={styles.cardFooter}>
          <Text style={styles.cardPrice}>
            From {formatPrice(provider.price)}
          </Text>
          <TouchableOpacity style={styles.cardButton} onPress={onViewDetails}>
            <Text style={styles.cardButtonText}>View Details</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? 20 : 16,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  cardClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    zIndex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  cardIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIcon: {
    fontSize: 28,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  cardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardRatingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  cardReviewCount: {
    fontSize: 13,
    color: '#666',
  },
  cardCategory: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
    marginBottom: 8,
  },
  cardAddress: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3B82F6',
  },
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
  },
  cardButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
