import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
  hasLocation: boolean;
  onRequestPermission: () => void;
}

export function EmptyState({ hasLocation, onRequestPermission }: EmptyStateProps) {
  if (!hasLocation) {
    return (
      <View style={styles.emptyState}>
        <Ionicons name="location-outline" size={64} color="#ccc" />
        <Text style={styles.emptyTitle}>Location Required</Text>
        <Text style={styles.emptyText}>
          Enable location to discover services near you
        </Text>
        <TouchableOpacity
          style={styles.enableLocationButton}
          onPress={onRequestPermission}
        >
          <Text style={styles.enableLocationText}>Enable Location</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.emptyState}>
      <Ionicons name="search-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>No Providers Found</Text>
      <Text style={styles.emptyText}>
        Try adjusting your search radius or category filter
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  enableLocationButton: {
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 28,
    backgroundColor: '#10B981',
    borderRadius: 14,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  enableLocationText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
