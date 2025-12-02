import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/src/components/ui/Input';
import { useLocationStore } from '@/src/store/locationStore';

export interface LocationContactInfo {
  latitude: number | null;
  longitude: number | null;
  address: string;
  contactNumber: string;
}

interface LocationContactStepProps {
  data: LocationContactInfo;
  onChange: (data: LocationContactInfo) => void;
  errors: Partial<Record<keyof LocationContactInfo, string>>;
}

export function LocationContactStep({ data, onChange, errors }: LocationContactStepProps) {
  const [requestingLocation, setRequestingLocation] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const { requestPermission, getCurrentLocation, location } = useLocationStore();

  const updateField = <K extends keyof LocationContactInfo>(
    field: K,
    value: LocationContactInfo[K]
  ) => {
    onChange({ ...data, [field]: value });
  };

  const handleRequestLocation = async () => {
    setRequestingLocation(true);
    try {
      const granted = await requestPermission();

      if (!granted) {
        Alert.alert(
          'Location Permission Denied',
          'Location access is required to help customers find your business. You can enter coordinates manually or enable location in settings.',
          [
            { text: 'OK', style: 'cancel' },
            {
              text: 'Enter Manually',
              onPress: () => {
                setShowManualEntry(true);
              },
            },
          ]
        );
        return;
      }

      // Get current location
      const currentLocation = await getCurrentLocation();

      if (currentLocation) {
        onChange({
          ...data,
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        });

        Alert.alert(
          'Location Set',
          'Your location has been successfully retrieved. Please enter your business address below.',
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error('Error getting location:', error);
      Alert.alert(
        'Location Error',
        error.message || 'Failed to get location. Please ensure location services are enabled in your device settings.',
        [
          { text: 'OK', style: 'cancel' },
          {
            text: 'Enter Manually',
            onPress: () => {
              setShowManualEntry(true);
            },
          },
        ]
      );
    } finally {
      setRequestingLocation(false);
    }
  };

  const hasLocation = data.latitude !== null && data.longitude !== null;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Where is your business located?</Text>
        <Text style={styles.subtitle}>
          This helps customers find you and see accurate distances
        </Text>

      {/* Location Permission Section */}
      <View style={styles.locationSection}>
        {!hasLocation ? (
          <>
            <View style={styles.locationIconContainer}>
              <Ionicons name="location" size={64} color="#3B82F6" />
            </View>
            <Text style={styles.locationTitle}>Enable Location Access</Text>
            <Text style={styles.locationDescription}>
              Allow location access to automatically set your business coordinates
            </Text>

            <TouchableOpacity
              style={styles.locationButton}
              onPress={handleRequestLocation}
              disabled={requestingLocation}
            >
              {requestingLocation ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="location" size={20} color="#FFFFFF" />
                  <Text style={styles.locationButtonText}>Get My Location</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.manualEntryToggle}
              onPress={() => setShowManualEntry(!showManualEntry)}
            >
              <Text style={styles.manualEntryToggleText}>
                Or enter coordinates manually
              </Text>
            </TouchableOpacity>

            {showManualEntry && (
              <View style={styles.manualEntryContainer}>
                <View style={styles.coordRow}>
                  <View style={styles.coordInput}>
                    <Text style={styles.coordLabel}>Latitude</Text>
                    <Input
                      placeholder="e.g., 6.5244"
                      value={data.latitude?.toString() || ''}
                      onChangeText={(text) => {
                        const lat = parseFloat(text);
                        if (!isNaN(lat)) {
                          updateField('latitude', lat);
                        }
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.coordInput}>
                    <Text style={styles.coordLabel}>Longitude</Text>
                    <Input
                      placeholder="e.g., 3.3792"
                      value={data.longitude?.toString() || ''}
                      onChangeText={(text) => {
                        const lng = parseFloat(text);
                        if (!isNaN(lng)) {
                          updateField('longitude', lng);
                        }
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                <Text style={styles.coordHint}>
                  You can get coordinates from Google Maps or any map service
                </Text>
              </View>
            )}

            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="map-outline" size={20} color="#3B82F6" />
                </View>
                <Text style={styles.featureText}>
                  Customers can see your business on the map
                </Text>
              </View>
              <View style={styles.featureItem}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="resize-outline" size={20} color="#3B82F6" />
                </View>
                <Text style={styles.featureText}>Show accurate distance to customers</Text>
              </View>
              <View style={styles.featureItem}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="search-outline" size={20} color="#3B82F6" />
                </View>
                <Text style={styles.featureText}>
                  Appear in location-based search results
                </Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.locationSuccessContainer}>
            <View style={styles.locationSuccessIconContainer}>
              <Ionicons name="checkmark-circle" size={48} color="#10B981" />
            </View>
            <Text style={styles.locationSuccessTitle}>Location Set</Text>
            <Text style={styles.locationSuccessCoords}>
              {data.latitude?.toFixed(6)}, {data.longitude?.toFixed(6)}
            </Text>
            <TouchableOpacity
              style={styles.changeLocationButton}
              onPress={handleRequestLocation}
              disabled={requestingLocation}
            >
              {requestingLocation ? (
                <ActivityIndicator size="small" color="#3B82F6" />
              ) : (
                <>
                  <Ionicons name="refresh" size={16} color="#3B82F6" />
                  <Text style={styles.changeLocationText}>Update Location</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {errors.latitude && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#EF4444" />
            <Text style={styles.errorText}>{errors.latitude}</Text>
          </View>
        )}
      </View>

      {/* Business Address */}
      <View style={styles.section}>
        <Input
          label="Business Address"
          placeholder="Enter your full business address"
          value={data.address}
          onChangeText={(text) => updateField('address', text)}
          error={errors.address}
          leftIcon={<Ionicons name="navigate" size={20} color="#3B82F6" />}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          required
        />
        <Text style={styles.hint}>
          Include street name, building number, area, and any landmarks
        </Text>
      </View>

      {/* Contact Number */}
      <View style={styles.section}>
        <Input
          label="Contact Number"
          placeholder="+234 XXX XXX XXXX"
          value={data.contactNumber}
          onChangeText={(text) => updateField('contactNumber', text)}
          error={errors.contactNumber}
          leftIcon={<Ionicons name="call" size={20} color="#3B82F6" />}
          keyboardType="phone-pad"
          required
        />
        <Text style={styles.hint}>
          This number will be visible to customers for inquiries and orders
        </Text>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 32,
    lineHeight: 22,
  },
  locationSection: {
    marginBottom: 32,
    padding: 24,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  locationIconContainer: {
    marginBottom: 16,
  },
  locationTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  locationDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    marginBottom: 24,
    minWidth: 180,
    justifyContent: 'center',
  },
  locationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  featuresList: {
    alignSelf: 'stretch',
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  locationSuccessContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  locationSuccessIconContainer: {
    marginBottom: 12,
  },
  locationSuccessTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  locationSuccessCoords: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'monospace',
    marginBottom: 16,
  },
  changeLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  changeLocationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    alignSelf: 'stretch',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
    fontStyle: 'italic',
  },
  manualEntryToggle: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  manualEntryToggleText: {
    fontSize: 14,
    color: '#3B82F6',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  manualEntryContainer: {
    width: '100%',
    marginTop: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  coordRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  coordInput: {
    flex: 1,
  },
  coordLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  coordHint: {
    fontSize: 11,
    color: '#9CA3AF',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
