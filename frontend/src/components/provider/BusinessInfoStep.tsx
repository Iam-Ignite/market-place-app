import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/src/components/ui/Input';
import { CategorySelect } from '@/src/components/ui/CategorySelect';

export interface BusinessInfo {
  serviceType: 'shop' | 'personal' | '';
  businessName: string;
  description: string;
  categoryId: string;
  categoryName: string;
}

interface BusinessInfoStepProps {
  data: BusinessInfo;
  onChange: (data: BusinessInfo) => void;
  errors: Partial<Record<keyof BusinessInfo, string>>;
}

export function BusinessInfoStep({ data, onChange, errors }: BusinessInfoStepProps) {
  const updateField = <K extends keyof BusinessInfo>(field: K, value: BusinessInfo[K]) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Tell us about your business</Text>
        <Text style={styles.subtitle}>
          This information helps customers find and trust your services
        </Text>

        {/* Service Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            What type of service do you provide? <Text style={styles.required}>*</Text>
          </Text>
          <Text style={styles.sectionHint}>
            Choose the option that best describes your business model
          </Text>

          <View style={styles.serviceTypeContainer}>
            <TouchableOpacity
              style={[
                styles.serviceTypeCard,
                data.serviceType === 'shop' && styles.serviceTypeCardSelected,
                errors.serviceType && !data.serviceType && styles.serviceTypeCardError,
              ]}
              onPress={() => updateField('serviceType', 'shop')}
            >
              <View
                style={[
                  styles.serviceTypeIconContainer,
                  data.serviceType === 'shop' && styles.serviceTypeIconContainerSelected,
                ]}
              >
                <Ionicons
                  name="storefront"
                  size={32}
                  color={data.serviceType === 'shop' ? '#3B82F6' : '#6B7280'}
                />
              </View>
              <Text
                style={[
                  styles.serviceTypeTitle,
                  data.serviceType === 'shop' && styles.serviceTypeTitleSelected,
                ]}
              >
                Product Shop
              </Text>
              <Text style={styles.serviceTypeDescription}>
                Sell physical products, food, or items that customers can order for delivery or
                pickup
              </Text>
              {data.serviceType === 'shop' && (
                <View style={styles.selectedCheckmark}>
                  <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.serviceTypeCard,
                data.serviceType === 'personal' && styles.serviceTypeCardSelected,
                errors.serviceType && !data.serviceType && styles.serviceTypeCardError,
              ]}
              onPress={() => updateField('serviceType', 'personal')}
            >
              <View
                style={[
                  styles.serviceTypeIconContainer,
                  data.serviceType === 'personal' && styles.serviceTypeIconContainerSelected,
                ]}
              >
                <Ionicons
                  name="person"
                  size={32}
                  color={data.serviceType === 'personal' ? '#3B82F6' : '#6B7280'}
                />
              </View>
              <Text
                style={[
                  styles.serviceTypeTitle,
                  data.serviceType === 'personal' && styles.serviceTypeTitleSelected,
                ]}
              >
                Personal Service
              </Text>
              <Text style={styles.serviceTypeDescription}>
                Provide appointment-based services or consultations that require booking a time slot
              </Text>
              {data.serviceType === 'personal' && (
                <View style={styles.selectedCheckmark}>
                  <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                </View>
              )}
            </TouchableOpacity>
          </View>

          {errors.serviceType && !data.serviceType && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={14} color="#EF4444" />
              <Text style={styles.errorText}>{errors.serviceType}</Text>
            </View>
          )}
        </View>

        {/* Business Name */}
        <Input
          label="Business Name"
          placeholder="e.g., Joe's Barber Shop"
          value={data.businessName}
          onChangeText={(text) => updateField('businessName', text)}
          error={errors.businessName}
          leftIcon={<Ionicons name="business" size={20} color="#3B82F6" />}
          required
        />

        {/* Category Selection */}
        <CategorySelect
          label="Business Category"
          value={data.categoryId}
          onChange={(categoryId, categoryName) => {
            onChange({ ...data, categoryId, categoryName });
          }}
          error={errors.categoryId}
          required
        />

        {/* Description */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>
            Business Description <Text style={styles.required}>*</Text>
          </Text>
          <Input
            placeholder="Describe your business, what makes it special, and what services/products you offer..."
            value={data.description}
            onChangeText={(text) => updateField('description', text)}
            error={errors.description}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            style={styles.textArea}
          />
          <Text style={styles.characterCount}>
            {data.description.length} / 500 characters
            {data.description.length < 10 && ' (minimum 10)'}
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
  content: {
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
  section: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 16,
  },
  required: {
    color: '#EF4444',
  },
  serviceTypeContainer: {
    gap: 16,
  },
  serviceTypeCard: {
    position: 'relative',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  serviceTypeCardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  serviceTypeCardError: {
    borderColor: '#FCA5A5',
  },
  serviceTypeIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  serviceTypeIconContainerSelected: {
    backgroundColor: '#DBEAFE',
  },
  serviceTypeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  serviceTypeTitleSelected: {
    color: '#3B82F6',
  },
  serviceTypeDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  exampleContainer: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  exampleLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  exampleText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
  },
  selectedCheckmark: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
    textAlign: 'right',
  },
});
