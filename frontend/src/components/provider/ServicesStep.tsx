import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Input } from '@/src/components/ui/Input';
import { compressAndConvertToBase64 } from '@/src/utils/imageUtils';

export interface Service {
  id: string;
  name: string;
  price: string; // String for input, will be converted to number
  duration: string; // String for input (in minutes), will be converted to number
  image?: string; // Optional base64 data URI for product/service image
  itemType?: 'product' | 'service';
}

export interface ServicesInfo {
  services: Service[];
}

interface ServicesStepProps {
  data: ServicesInfo;
  onChange: (data: ServicesInfo) => void;
  errors: Partial<Record<keyof ServicesInfo, string>>;
  businessType: 'shop' | 'personal';
}

export function ServicesStep({ data, onChange, errors, businessType }: ServicesStepProps) {
  const isShop = businessType === 'shop';
  const itemLabel = isShop ? 'Product' : 'Service';
  const itemsLabel = isShop ? 'Products' : 'Services';

  const [editingService, setEditingService] = useState<Service>({
    id: '',
    name: '',
    price: '',
    duration: '',
    image: undefined,
  });
  const [serviceErrors, setServiceErrors] = useState<Partial<Record<keyof Service, string>>>({});
  const [uploadingImage, setUploadingImage] = useState(false);

  const validateService = (service: Service): boolean => {
    const errors: Partial<Record<keyof Service, string>> = {};

    if (!service.name.trim()) {
      errors.name = `${itemLabel} name is required`;
    }

    const price = parseFloat(service.price);
    if (!service.price || isNaN(price) || price <= 0) {
      errors.price = 'Enter a valid price';
    }

    // Duration is optional for shops (products), required for services
    if (!isShop) {
      const duration = parseInt(service.duration);
      if (!service.duration || isNaN(duration) || duration <= 0) {
        errors.duration = 'Enter a valid duration in minutes';
      }
    } else if (service.duration) {
      // If shop provides duration, validate it's a valid number
      const duration = parseInt(service.duration);
      if (isNaN(duration) || duration <= 0) {
        errors.duration = 'Enter a valid prep time in minutes';
      }
    }

    setServiceErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow access to your photo library.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsMultipleSelection: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setUploadingImage(true);
        try {
          const base64 = await compressAndConvertToBase64(result.assets[0].uri, 400, 400, 0.7);
          setEditingService({ ...editingService, image: base64 });
        } catch (error: any) {
          Alert.alert('Error', 'Failed to process image: ' + error.message);
        } finally {
          setUploadingImage(false);
        }
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to pick image: ' + error.message);
    }
  };

  const removeImage = () => {
    setEditingService({ ...editingService, image: undefined });
  };

  const addService = () => {
    if (!validateService(editingService)) {
      return;
    }

    const newService: Service = {
      id: Date.now().toString(),
      name: editingService.name.trim(),
      price: editingService.price,
      duration: editingService.duration,
      image: editingService.image,
      itemType: isShop ? 'product' : 'service',
    };

    onChange({ services: [...data.services, newService] });
    setEditingService({ id: '', name: '', price: '', duration: '', image: undefined });
    setServiceErrors({});
  };

  const removeService = (id: string) => {
    Alert.alert(`Remove ${itemLabel}`, `Are you sure you want to remove this ${itemLabel.toLowerCase()}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          onChange({ services: data.services.filter((s) => s.id !== id) });
        },
      },
    ]);
  };

  const formatPrice = (price: string): string => {
    const num = parseFloat(price);
    return isNaN(num) ? price : `₦${num.toLocaleString()}`;
  };

  const formatDuration = (duration: string): string => {
    const num = parseInt(duration);
    if (isNaN(num)) return duration;
    if (num < 60) return `${num} mins`;
    const hours = Math.floor(num / 60);
    const mins = num % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add your {itemsLabel.toLowerCase()}</Text>
        <Text style={styles.subtitle}>
          {isShop
            ? 'List the products you sell with pricing and optional prep time'
            : 'List the services you offer with pricing and duration'}
        </Text>

        {/* Existing Services List */}
        {data.services.length > 0 && (
          <View style={styles.servicesContainer}>
            <Text style={styles.sectionLabel}>
              Your {itemsLabel} ({data.services.length})
            </Text>
            {data.services.map((service) => (
              <View key={service.id} style={styles.serviceCard}>
                {service.image && (
                  <Image source={{ uri: service.image }} style={styles.serviceImage} />
                )}
                <View style={styles.serviceIcon}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                </View>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <View style={styles.serviceDetails}>
                    <View style={styles.serviceDetailItem}>
                      <Ionicons name="cash-outline" size={14} color="#6B7280" />
                      <Text style={styles.serviceDetailText}>{formatPrice(service.price)}</Text>
                    </View>
                    <View style={styles.serviceDetailItem}>
                      <Ionicons name="time-outline" size={14} color="#6B7280" />
                      <Text style={styles.serviceDetailText}>
                        {formatDuration(service.duration)}
                      </Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeService(service.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Add New Service Form */}
        <View style={styles.addServiceContainer}>
          <Text style={styles.sectionLabel}>
            {data.services.length === 0 ? `Add Your First ${itemLabel}` : `Add Another ${itemLabel}`}{' '}
            <Text style={styles.required}>*</Text>
          </Text>

          <Input
            label={`${itemLabel} Name`}
            placeholder={isShop ? 'e.g., Burger, T-Shirt, Laptop' : 'e.g., Haircut, Oil Change, House Cleaning'}
            value={editingService.name}
            onChangeText={(text) => setEditingService({ ...editingService, name: text })}
            error={serviceErrors.name}
            leftIcon={<Ionicons name={isShop ? 'cube' : 'cut'} size={20} color="#3B82F6" />}
          />

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Price (₦)"
                placeholder="5000"
                value={editingService.price}
                onChangeText={(text) => setEditingService({ ...editingService, price: text })}
                error={serviceErrors.price}
                keyboardType="numeric"
                leftIcon={<Ionicons name="cash-outline" size={20} color="#3B82F6" />}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label={isShop ? 'Prep Time (optional)' : 'Duration (mins)'}
                placeholder="30"
                value={editingService.duration}
                onChangeText={(text) => setEditingService({ ...editingService, duration: text })}
                error={serviceErrors.duration}
                keyboardType="numeric"
                leftIcon={<Ionicons name="time-outline" size={20} color="#3B82F6" />}
              />
            </View>
          </View>

          {/* Image Upload Section */}
          <View style={styles.imageSection}>
            <Text style={styles.imageLabel}>
              {itemLabel} Image <Text style={styles.optional}>(optional)</Text>
            </Text>

            {editingService.image ? (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: editingService.image }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={removeImage}
                  disabled={uploadingImage}
                >
                  <Ionicons name="close-circle" size={24} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.imagePickerButton}
                onPress={pickImage}
                disabled={uploadingImage}
              >
                {uploadingImage ? (
                  <>
                    <ActivityIndicator size="small" color="#3B82F6" />
                    <Text style={styles.imagePickerText}>Processing...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="image-outline" size={32} color="#3B82F6" />
                    <Text style={styles.imagePickerText}>Add Image</Text>
                    <Text style={styles.imagePickerSubtext}>
                      Show your customers what they're getting
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity style={styles.addButton} onPress={addService}>
            <Ionicons name="add-circle" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add {itemLabel}</Text>
          </TouchableOpacity>
        </View>

        {errors.services && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#EF4444" />
            <Text style={styles.errorText}>{errors.services}</Text>
          </View>
        )}

        {data.services.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="list-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyText}>No {itemsLabel.toLowerCase()} added yet</Text>
            <Text style={styles.emptySubtext}>
              Add at least one {itemLabel.toLowerCase()} to continue with onboarding
            </Text>
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 You can add more {itemsLabel.toLowerCase()} or edit existing ones later from your provider dashboard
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
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  required: {
    color: '#EF4444',
  },
  servicesContainer: {
    marginBottom: 32,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  serviceIcon: {
    marginRight: 12,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  serviceDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  serviceDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  serviceDetailText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  removeButton: {
    padding: 8,
  },
  addServiceContainer: {
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfWidth: {
    flex: 1,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    marginTop: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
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
  infoBox: {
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
  serviceImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    marginRight: 12,
  },
  imageSection: {
    marginBottom: 20,
  },
  imageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  optional: {
    color: '#9CA3AF',
    fontWeight: '400',
  },
  imagePickerButton: {
    height: 140,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  imagePickerText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3B82F6',
  },
  imagePickerSubtext: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  imagePreviewContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  imagePreview: {
    width: 140,
    height: 140,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  removeImageButton: {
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
});
