import React from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { PhotoPicker } from '@/src/components/ui/PhotoPicker';

export interface PhotosInfo {
  photos: string[]; // Array of base64 data URIs
}

interface PhotosStepProps {
  data: PhotosInfo;
  onChange: (data: PhotosInfo) => void;
  errors: Partial<Record<keyof PhotosInfo, string>>;
}

export function PhotosStep({ data, onChange, errors }: PhotosStepProps) {
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Showcase your business</Text>
      <Text style={styles.subtitle}>
        Add photos that highlight your products, services, and work environment
      </Text>

      <View style={styles.tipsContainer}>
        <Text style={styles.tipsTitle}>📸 Photo Tips</Text>
        <View style={styles.tipsList}>
          <Text style={styles.tipItem}>• Use clear, well-lit photos</Text>
          <Text style={styles.tipItem}>• Show your best work or products</Text>
          <Text style={styles.tipItem}>• Include your business exterior/interior</Text>
          <Text style={styles.tipItem}>• First photo will be your primary image</Text>
          <Text style={styles.tipItem}>• Avoid blurry or dark images</Text>
        </View>
      </View>

      <PhotoPicker
        photos={data.photos}
        onPhotosChange={(photos) => onChange({ photos })}
        maxPhotos={10}
        minPhotos={1}
        required
      />

      {errors.photos && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errors.photos}</Text>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          ℹ️ You can add more photos later from your profile settings. High-quality photos increase
          customer trust and bookings!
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
    marginBottom: 24,
    lineHeight: 22,
  },
  tipsContainer: {
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    marginBottom: 24,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 12,
  },
  tipsList: {
    gap: 6,
  },
  tipItem: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  errorContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '500',
  },
  infoBox: {
    marginTop: 20,
    padding: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  infoText: {
    fontSize: 13,
    color: '#166534',
    lineHeight: 20,
  },
});
