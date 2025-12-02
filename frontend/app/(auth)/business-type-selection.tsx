import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { trpc } from '@/src/api/trpc';

type BusinessTypeOption = 'shop' | 'service' | 'hybrid';

interface BusinessTypeCard {
  type: BusinessTypeOption;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  features: string[];
  color: string;
  primaryType?: 'shop' | 'service';
  secondaryType?: 'shop' | 'service';
}

const BUSINESS_TYPES: BusinessTypeCard[] = [
  {
    type: 'shop',
    icon: 'storefront',
    title: 'Product Shop',
    description: 'Sell physical products, food, or items for delivery or pickup',
    features: [
      'Manage product inventory',
      'Track orders and deliveries',
      'Handle cart and checkout',
      'Process payments',
    ],
    color: '#3B82F6',
    primaryType: 'shop',
  },
  {
    type: 'service',
    icon: 'person',
    title: 'Personal Service',
    description: 'Provide appointment-based services or consultations',
    features: [
      'Manage service bookings',
      'Track appointments',
      'Set availability hours',
      'Handle scheduling',
    ],
    color: '#10B981',
    primaryType: 'service',
  },
  {
    type: 'hybrid',
    icon: 'business',
    title: 'Hybrid Business',
    description: 'Offer both products and appointment services',
    features: [
      'All shop features',
      'All service features',
      'Unified dashboard',
      'Flexible management',
    ],
    color: '#8B5CF6',
    primaryType: 'shop',
    secondaryType: 'service',
  },
];

export default function BusinessTypeSelection() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<BusinessTypeOption | null>(null);
  const updateBusinessTypes = trpc.provider.updateBusinessTypes.useMutation();

  const handleContinue = async () => {
    if (!selectedType) {
      Alert.alert('Selection Required', 'Please select a business type to continue');
      return;
    }

    const selected = BUSINESS_TYPES.find((t) => t.type === selectedType);
    if (!selected) return;

    try {
      await updateBusinessTypes.mutateAsync({
        primaryBusinessType: selected.primaryType!,
        secondaryBusinessType: selected.secondaryType,
      });

      router.replace('/(provider)/dashboard' as any);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update business type');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="checkmark-circle" size={64} color="#10B981" />
            <Text style={styles.title}>Profile Created!</Text>
            <Text style={styles.subtitle}>
              Now, let's set up your business model. Choose how you want to operate on the platform.
            </Text>
          </View>

          {/* Business Type Cards */}
          <View style={styles.cardsContainer}>
            {BUSINESS_TYPES.map((businessType) => (
              <TouchableOpacity
                key={businessType.type}
                style={[
                  styles.card,
                  selectedType === businessType.type && styles.cardSelected,
                  { borderColor: selectedType === businessType.type ? businessType.color : '#E5E7EB' },
                ]}
                onPress={() => setSelectedType(businessType.type)}
              >
                {/* Icon */}
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor:
                        selectedType === businessType.type
                          ? `${businessType.color}20`
                          : '#F3F4F6',
                    },
                  ]}
                >
                  <Ionicons
                    name={businessType.icon}
                    size={32}
                    color={
                      selectedType === businessType.type ? businessType.color : '#6B7280'
                    }
                  />
                </View>

                {/* Title */}
                <Text
                  style={[
                    styles.cardTitle,
                    selectedType === businessType.type && {
                      color: businessType.color,
                    },
                  ]}
                >
                  {businessType.title}
                </Text>

                {/* Description */}
                <Text style={styles.cardDescription}>{businessType.description}</Text>

                {/* Features */}
                <View style={styles.featuresContainer}>
                  <Text style={styles.featuresTitle}>Features included:</Text>
                  {businessType.features.map((feature, index) => (
                    <View key={index} style={styles.featureItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={
                          selectedType === businessType.type
                            ? businessType.color
                            : '#6B7280'
                        }
                      />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>

                {/* Selected Badge */}
                {selectedType === businessType.type && (
                  <View style={[styles.selectedBadge, { backgroundColor: businessType.color }]}>
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                    <Text style={styles.selectedBadgeText}>Selected</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={24} color="#3B82F6" />
            <Text style={styles.infoText}>
              Don't worry! You can change your business type later in settings or enable additional
              features as your business grows.
            </Text>
          </View>

          {/* Quick Tutorial */}
          <View style={styles.tutorialBox}>
            <Text style={styles.tutorialTitle}>💡 Quick Guide</Text>
            <View style={styles.tutorialItem}>
              <Text style={styles.tutorialLabel}>Product Shop:</Text>
              <Text style={styles.tutorialText}>
                Perfect for businesses selling physical products, food, or items
              </Text>
            </View>
            <View style={styles.tutorialItem}>
              <Text style={styles.tutorialLabel}>Personal Service:</Text>
              <Text style={styles.tutorialText}>
                Ideal for appointment-based service providers
              </Text>
            </View>
            <View style={styles.tutorialItem}>
              <Text style={styles.tutorialLabel}>Hybrid Business:</Text>
              <Text style={styles.tutorialText}>
                For businesses that sell products AND offer services
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedType && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={!selectedType || updateBusinessTypes.isPending}
        >
          {updateBusinessTypes.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.continueButtonText}>Continue to Dashboard</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  cardsContainer: {
    gap: 20,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  cardSelected: {
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 20,
  },
  featuresContainer: {
    gap: 10,
  },
  featuresTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  selectedBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
  },
  tutorialBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tutorialTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  tutorialItem: {
    marginBottom: 12,
  },
  tutorialLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  tutorialText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#3B82F6',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  continueButtonDisabled: {
    backgroundColor: '#D1D5DB',
    shadowOpacity: 0,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
