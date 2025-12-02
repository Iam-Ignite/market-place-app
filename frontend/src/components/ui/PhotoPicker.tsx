import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { compressMultipleImages } from '@/src/utils/imageUtils';

interface PhotoPickerProps {
  photos: string[]; // Array of base64 data URIs
  onPhotosChange: (photos: string[]) => void;
  maxPhotos?: number;
  minPhotos?: number;
  required?: boolean;
}

export function PhotoPicker({
  photos,
  onPhotosChange,
  maxPhotos = 10,
  minPhotos = 1,
  required = false,
}: PhotoPickerProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library to upload images.'
      );
      return false;
    }
    return true;
  };

  const pickImages = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    const remainingSlots = maxPhotos - photos.length;
    if (remainingSlots <= 0) {
      Alert.alert('Maximum Photos', `You can only upload ${maxPhotos} photos.`);
      return;
    }

    try {
      // Simple configuration that works across all platforms
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true, // Enable base64 encoding
      });

      console.log('ImagePicker result:', JSON.stringify(result, null, 2));

      if (!result.canceled) {
        if (result.assets && Array.isArray(result.assets) && result.assets.length > 0) {
          // Limit to remaining slots
          const selectedAssets = result.assets.slice(0, remainingSlots);
          const uris = selectedAssets.map((asset) => asset.uri);

          if (uris.length > remainingSlots) {
            Alert.alert(
              'Too Many Photos',
              `You can only add ${remainingSlots} more photo(s). Only the first ${remainingSlots} will be uploaded.`
            );
          }

          await processImages(uris);
        } else if (result.uri) {
          // Fallback for single image selection (older API)
          await processImages([result.uri]);
        } else {
          console.warn('No assets or uri in result:', result);
        }
      }
    } catch (error: any) {
      console.error('Error picking images:', error);
      Alert.alert('Error', 'Failed to pick images. ' + (error.message || 'Please try again.'));
    }
  };

  const processImages = async (uris: string[]) => {
    setUploading(true);
    setUploadProgress({ current: 0, total: uris.length });

    try {
      // Compress and convert images to base64
      const base64Images = await compressMultipleImages(uris, (current, total) => {
        setUploadProgress({ current, total });
      });

      // Add to existing photos
      onPhotosChange([...photos, ...base64Images]);
    } catch (error: any) {
      console.error('Error processing images:', error);
      Alert.alert('Processing Failed', error.message || 'Failed to process images');
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const removePhoto = (index: number) => {
    Alert.alert('Remove Photo', 'Are you sure you want to remove this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          const newPhotos = photos.filter((_, i) => i !== index);
          onPhotosChange(newPhotos);
        },
      },
    ]);
  };

  const isValidCount = photos.length >= minPhotos;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>
          Business Photos {required && <Text style={styles.required}>*</Text>}
        </Text>
        <Text style={styles.count}>
          {photos.length} / {maxPhotos}
          {minPhotos > 0 && ` (min ${minPhotos})`}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.photosContainer}
      >
        {photos.map((photo, index) => (
          <View key={index} style={styles.photoWrapper}>
            <Image source={{ uri: photo }} style={styles.photo} />
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removePhoto(index)}
              disabled={uploading}
            >
              <Ionicons name="close-circle" size={24} color="#EF4444" />
            </TouchableOpacity>
            {index === 0 && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryText}>Primary</Text>
              </View>
            )}
          </View>
        ))}

        {photos.length < maxPhotos && !uploading && (
          <TouchableOpacity style={styles.addButton} onPress={pickImages}>
            <Ionicons name="camera" size={32} color="#3B82F6" />
            <Text style={styles.addButtonText}>Add Photos</Text>
          </TouchableOpacity>
        )}

        {uploading && (
          <View style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.uploadingText}>
              Processing {uploadProgress.current} of {uploadProgress.total}...
            </Text>
          </View>
        )}
      </ScrollView>

      {photos.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="images-outline" size={48} color="#9CA3AF" />
          <Text style={styles.emptyText}>No photos added yet</Text>
          <Text style={styles.emptySubtext}>
            {minPhotos > 0
              ? `Add at least ${minPhotos} photo${minPhotos > 1 ? 's' : ''} to continue`
              : 'Add photos to showcase your business'}
          </Text>
        </View>
      )}

      {!isValidCount && photos.length > 0 && (
        <View style={styles.warningContainer}>
          <Ionicons name="alert-circle" size={16} color="#F59E0B" />
          <Text style={styles.warningText}>
            Add {minPhotos - photos.length} more photo{minPhotos - photos.length > 1 ? 's' : ''} to
            meet minimum requirement
          </Text>
        </View>
      )}

      <Text style={styles.hint}>
        First photo will be your primary business photo. Drag to reorder (coming soon).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  required: {
    color: '#EF4444',
  },
  count: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  photosContainer: {
    paddingVertical: 8,
    gap: 12,
  },
  photoWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  photo: {
    width: 160,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  primaryText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  addButton: {
    width: 160,
    height: 120,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  uploadingContainer: {
    width: 160,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadingText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500',
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
    fontStyle: 'italic',
  },
});
