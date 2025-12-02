import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { trpc } from '@/src/api/trpc';

interface CategorySelectProps {
  label: string;
  value: string; // Category ID
  onChange: (categoryId: string, categoryName: string) => void;
  error?: string;
  required?: boolean;
}

export function CategorySelect({
  label,
  value,
  onChange,
  error,
  required = false,
}: CategorySelectProps) {
  const [showModal, setShowModal] = useState(false);
  const { data: categories, isLoading } = trpc.category.getAll.useQuery();

  const selectedCategory = categories?.find((cat) => cat.id === value);

  const handleSelect = (categoryId: string, categoryName: string) => {
    onChange(categoryId, categoryName);
    setShowModal(false);
  };

  // Get icon name based on category name
  const getCategoryIcon = (name: string): keyof typeof Ionicons.glyphMap => {
    const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
      // Food & Dining
      'Restaurants': 'restaurant',
      'Bakery & Cafe': 'cafe',
      'Fast Food': 'fast-food',
      'Catering': 'restaurant',
      'Grocery & Food Delivery': 'cart',

      // Beauty & Personal Care
      'Barber': 'cut',
      'Beauty & Spa': 'sparkles',
      'Hair Salon': 'cut',
      'Makeup Artist': 'color-palette',
      'Massage & Wellness': 'heart',

      // Fashion & Retail
      'Boutique': 'bag-handle',
      'Tailor': 'shirt',
      'Jewelry & Accessories': 'diamond',
      'Shoe Repair & Sales': 'footsteps',

      // Home Services
      'Laundry': 'shirt',
      'Home Cleaning': 'home',
      'Plumbing': 'water',
      'Electrician': 'flash',
      'Carpentry & Woodwork': 'hammer',
      'Painting & Decoration': 'color-palette',
      'Pest Control': 'bug',
      'Gardening & Landscaping': 'leaf',
      'Moving & Storage': 'cube',

      // Repairs & Maintenance
      'Repairs': 'construct',
      'Phone & Computer Repair': 'phone-portrait',
      'Appliance Repair': 'build',
      'HVAC Services': 'snow',

      // Automotive
      'Car Services': 'car',
      'Car Wash & Detailing': 'car-sport',
      'Auto Repair & Mechanics': 'car',
      'Tire Services': 'disc',

      // Health & Wellness
      'Fitness & Gym': 'fitness',
      'Yoga & Pilates': 'body',
      'Pharmacy & Medical Supplies': 'medical',
      'Physiotherapy': 'medkit',
      'Dentistry': 'medical',

      // Professional Services
      'Photography': 'camera',
      'Videography': 'videocam',
      'Event Planning': 'calendar',
      'Printing & Design': 'print',
      'Tutoring & Education': 'book',
      'Music Lessons': 'musical-notes',
      'Legal Services': 'document-text',
      'Accounting & Tax': 'calculator',

      // Pet Services
      'Pet Services': 'paw',
      'Pet Grooming': 'cut',
      'Veterinary': 'medical',
      'Pet Training': 'paw',

      // Entertainment & Recreation
      'DJ & Entertainment': 'musical-notes',
      'Art & Craft Classes': 'brush',
      'Dance Classes': 'body',
      'Sports Coaching': 'basketball',

      // Miscellaneous
      'Delivery Services': 'bicycle',
      'Courier & Logistics': 'send',
      'Security Services': 'shield-checkmark',
      'Travel & Tourism': 'airplane',
      'Real Estate': 'business',
    };

    // Try exact match first
    if (iconMap[name]) {
      return iconMap[name];
    }

    // Try partial match
    for (const [key, icon] of Object.entries(iconMap)) {
      if (name.toLowerCase().includes(key.toLowerCase())) {
        return icon;
      }
    }

    // Default icon
    return 'grid';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>

      <TouchableOpacity
        style={[styles.selectButton, error && styles.selectButtonError]}
        onPress={() => setShowModal(true)}
      >
        {selectedCategory ? (
          <>
            <View style={styles.iconContainer}>
              <Ionicons name={getCategoryIcon(selectedCategory.name)} size={20} color="#3B82F6" />
            </View>
            <Text style={styles.selectedText}>{selectedCategory.name}</Text>
          </>
        ) : (
          <Text style={styles.placeholderText}>Select a category</Text>
        )}
        <Ionicons name="chevron-down" size={20} color="#6B7280" style={styles.chevron} />
      </TouchableOpacity>

      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={14} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Category Selection Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.loadingText}>Loading categories...</Text>
              </View>
            ) : (
              <ScrollView style={styles.categoriesScrollView} showsVerticalScrollIndicator={false}>
                {categories?.map((category) => {
                  const isSelected = value === category.id;
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[styles.categoryItem, isSelected && styles.categoryItemSelected]}
                      onPress={() => handleSelect(category.id, category.name)}
                    >
                      <View style={styles.categoryIconContainer}>
                        <Ionicons
                          name={getCategoryIcon(category.name)}
                          size={24}
                          color={isSelected ? '#3B82F6' : '#6B7280'}
                        />
                      </View>
                      <Text
                        style={[styles.categoryName, isSelected && styles.categoryNameSelected]}
                      >
                        {category.name}
                      </Text>
                      {isSelected && <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
  },
  selectButtonError: {
    borderColor: '#EF4444',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedText: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  placeholderText: {
    flex: 1,
    fontSize: 15,
    color: '#9CA3AF',
  },
  chevron: {
    marginLeft: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  errorText: {
    fontSize: 13,
    color: '#EF4444',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
  },
  categoriesScrollView: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  categoryItemSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  categoryNameSelected: {
    color: '#3B82F6',
    fontWeight: '600',
  },
});
