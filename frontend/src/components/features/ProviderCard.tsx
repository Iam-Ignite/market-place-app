import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Provider } from '@/src/types';
import { isProviderOpen } from '@/src/utils/openingHours';

interface ProviderCardProps {
  provider: Provider;
  distance?: number;
  onPress: () => void;
}

export function ProviderCard({ provider, distance, onPress }: ProviderCardProps) {
  const photo = provider.photos[0] || 'https://via.placeholder.com/300x200?text=No+Image';
  const isOpen = isProviderOpen(provider.openingHours);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Image source={{ uri: photo }} style={styles.image} resizeMode="cover" />

      {!isOpen && (
        <View style={styles.closedBadge}>
          <Text style={styles.closedText}>Closed</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {provider.businessName}
          </Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color="#FFB800" />
            <Text style={styles.ratingText}>
              {provider.rating.toFixed(1)}
            </Text>
            <Text style={styles.reviewCount}>({provider.reviewCount})</Text>
          </View>
        </View>

        <View style={styles.categoryRow}>
          <Text style={styles.categoryIcon}>{provider.category.icon}</Text>
          <Text style={styles.categoryName}>{provider.category.name}</Text>
        </View>

        <View style={styles.footer}>
          {distance !== undefined && (
            <View style={styles.distance}>
              <Ionicons name="location-outline" size={14} color="#666" />
              <Text style={styles.distanceText}>
                {distance < 1000
                  ? `${Math.round(distance)}m away`
                  : `${(distance / 1000).toFixed(1)}km away`}
              </Text>
            </View>
          )}

          {provider.services.length > 0 && (
            <Text style={styles.price}>
              From ₦{Math.min(...provider.services.map((s) => s.price)).toLocaleString()}
            </Text>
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
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#E5E5E5',
  },
  closedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  closedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    marginRight: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  reviewCount: {
    fontSize: 12,
    color: '#666',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryName: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    fontSize: 13,
    color: '#666',
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
});
