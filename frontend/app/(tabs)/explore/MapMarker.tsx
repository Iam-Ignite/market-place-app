import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MapMarkerProps {
  icon: string;
}

export function MapMarker({ icon }: MapMarkerProps) {
  return (
    <View style={styles.markerContainer}>
      <View style={styles.marker}>
        <Text style={styles.markerIcon}>{icon}</Text>
      </View>
      <View style={styles.markerArrow} />
    </View>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
  },
  markerIcon: {
    fontSize: 24,
  },
  markerArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#3B82F6',
    marginTop: -1,
  },
});
