import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/src/components/ui/Button';
import { trpc } from '@/src/api/trpc';
import { useLocationStore } from '@/src/store/locationStore';

const INTEREST_CATEGORIES = [
  { id: '1', name: 'Restaurants', icon: 'restaurant' },
  { id: '2', name: 'Barber', icon: 'cut' },
  { id: '3', name: 'Laundry', icon: 'shirt' },
  { id: '4', name: 'Beauty & Spa', icon: 'sparkles' },
  { id: '5', name: 'Repairs', icon: 'construct' },
  { id: '6', name: 'Home Cleaning', icon: 'home' },
  { id: '7', name: 'Car Services', icon: 'car' },
  { id: '8', name: 'Boutique', icon: 'bag-handle' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [step, setStep] = useState<'interests' | 'location'>('interests');

  const { requestPermission, hasPermission } = useLocationStore();
  const { data: categories } = trpc.category.getAll.useQuery();
  const updateInterestsMutation = trpc.auth.updateInterests.useMutation();

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((catId) => catId !== id) : [...prev, id]
    );
  };

  const handleContinue = async () => {
    if (step === 'interests') {
      if (selectedCategories.length === 0) {
        Alert.alert('Select Interests', 'Please select at least one category');
        return;
      }

      // Save interests
      try {
        await updateInterestsMutation.mutateAsync({
          interests: selectedCategories,
        });
        setStep('location');
      } catch (error: any) {
        Alert.alert('Error', error.message);
      }
    } else {
      // Request location permission
      const granted = await requestPermission();

      if (!granted) {
        Alert.alert(
          'Location Permission',
          'Location access helps us show you nearby services. You can enable it later in settings.',
          [
            { text: 'Skip', onPress: () => router.replace('/(tabs)') },
            { text: 'Try Again', onPress: () => requestPermission() },
          ]
        );
      } else {
        router.replace('/(tabs)');
      }
    }
  };

  const handleSkip = () => {
    if (step === 'interests') {
      setStep('location');
    } else {
      router.replace('/(tabs)');
    }
  };

  if (step === 'interests') {
    // Use categories from API if available, otherwise use local list
    const displayCategories = categories || INTEREST_CATEGORIES;

    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.title}>What are you looking for?</Text>
            <Text style={styles.subtitle}>
              Select categories to personalize your experience
            </Text>

            <View style={styles.categoriesGrid}>
              {displayCategories.map((category) => {
                const isSelected = selectedCategories.includes(category.id);
                return (
                  <TouchableOpacity
                    key={category.id}
                    style={[styles.categoryCard, isSelected && styles.categoryCardSelected]}
                    onPress={() => toggleCategory(category.id)}
                  >
                    <View style={styles.categoryIconContainer}>
                      <Ionicons name={category.icon as any} size={24} color="#3B82F6" />
                    </View>
                    <Text style={[styles.categoryName, isSelected && styles.categoryNameSelected]}>
                      {category.name}
                    </Text>
                    {isSelected && (
                      <View style={styles.selectedBadge}>
                        <Ionicons name="checkmark" size={16} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.selectedCount}>
            {selectedCategories.length} {selectedCategories.length === 1 ? 'category' : 'categories'}{' '}
            selected
          </Text>
          <Button
            title="Continue"
            onPress={handleContinue}
            disabled={selectedCategories.length === 0}
            loading={updateInterestsMutation.isPending}
            fullWidth
          />
        </View>
      </View>
    );
  }

  // Location permission step
  return (
    <View style={styles.container}>
      <View style={styles.locationContent}>
        <View style={styles.locationIconContainer}>
          <Ionicons name="location" size={64} color="#3B82F6" />
        </View>
        <Text style={styles.title}>Enable Location</Text>
        <Text style={styles.locationDescription}>
          Allow location access to discover services near you and get personalized recommendations
        </Text>

        <View style={styles.locationFeatures}>
          <View style={styles.featureItem}>
            <View style={styles.featureIconContainer}>
              <Ionicons name="map-outline" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.featureText}>Find providers nearby</Text>
          </View>
          <View style={styles.featureItem}>
            <View style={styles.featureIconContainer}>
              <Ionicons name="resize-outline" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.featureText}>See accurate distances</Text>
          </View>
          <View style={styles.featureItem}>
            <View style={styles.featureIconContainer}>
              <Ionicons name="star-outline" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.featureText}>Get better recommendations</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="Enable Location" onPress={handleContinue} fullWidth />
        <TouchableOpacity style={styles.skipLocationButton} onPress={handleSkip}>
          <Text style={styles.skipLocationText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
    padding: 10,
  },
  skipText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '47%',
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  categoryCardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  categoryNameSelected: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  selectedCount: {
    textAlign: 'center',
    color: '#666',
    fontSize: 14,
    marginBottom: 12,
  },
  locationContent: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationIconContainer: {
    marginBottom: 24,
  },
  locationDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  locationFeatures: {
    alignSelf: 'stretch',
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  skipLocationButton: {
    marginTop: 12,
    alignItems: 'center',
    padding: 12,
  },
  skipLocationText: {
    color: '#666',
    fontSize: 16,
  },
});
