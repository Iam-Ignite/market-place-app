import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SORT_OPTIONS } from './mapStyles';

type SortByValue = 'distance' | 'price' | 'rating' | 'popularity';
type ServiceType = 'all' | 'shop' | 'personal';

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface FilterModalProps {
  visible: boolean;
  selectedRadius: number | undefined;
  selectedServiceType: ServiceType;
  selectedCategory: string | undefined;
  sortBy: SortByValue;
  categories: Category[] | undefined;
  onClose: () => void;
  onRadiusChange: (radius: number | undefined) => void;
  onServiceTypeChange: (type: ServiceType) => void;
  onCategoryChange: (categoryId: string | undefined) => void;
  onSortChange: (sort: SortByValue) => void;
  onClearAll: () => void;
}

export function FilterModal({
  visible,
  selectedRadius,
  selectedServiceType,
  selectedCategory,
  sortBy,
  categories,
  onClose,
  onRadiusChange,
  onServiceTypeChange,
  onCategoryChange,
  onSortChange,
  onClearAll,
}: FilterModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.filterModalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Distance/Radius Section */}
            <View style={styles.filterSectionContainer}>
              <Text style={styles.filterSectionTitle}>Distance</Text>
              <View style={styles.radiusOptions}>
                {[
                  { value: undefined, label: 'Show All', subtitle: 'Any distance' },
                  { value: 5000, label: 'Within 5km', subtitle: 'Very close' },
                  { value: 10000, label: 'Within 10km', subtitle: 'Close by' },
                  { value: 20000, label: 'Within 20km', subtitle: 'Nearby' },
                  { value: 50000, label: 'Within 50km', subtitle: 'Extended area' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    style={[
                      styles.radiusOption,
                      selectedRadius === option.value && styles.radiusOptionActive,
                    ]}
                    onPress={() => onRadiusChange(option.value)}
                  >
                    <View style={styles.radiusOptionContent}>
                      <Text
                        style={[
                          styles.radiusOptionText,
                          selectedRadius === option.value && styles.radiusOptionTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                      <Text
                        style={[
                          styles.radiusOptionSubtitle,
                          selectedRadius === option.value && styles.radiusOptionSubtitleActive,
                        ]}
                      >
                        {option.subtitle}
                      </Text>
                    </View>
                    {selectedRadius === option.value && (
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Service Type Section */}
            <View style={styles.filterSectionContainer}>
              <Text style={styles.filterSectionTitle}>Service Type</Text>
              <View style={styles.serviceTypeOptions}>
                {[
                  { value: 'all' as const, label: 'All Services', icon: 'grid-outline' },
                  { value: 'shop' as const, label: 'Shop Service', icon: 'storefront-outline' },
                  { value: 'personal' as const, label: 'Personal Service', icon: 'person-outline' },
                ].map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.serviceTypeOption,
                      selectedServiceType === type.value && styles.serviceTypeOptionActive,
                    ]}
                    onPress={() => onServiceTypeChange(type.value)}
                  >
                    <Ionicons
                      name={type.icon as any}
                      size={18}
                      color={selectedServiceType === type.value ? '#fff' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.serviceTypeText,
                        selectedServiceType === type.value && styles.serviceTypeTextActive,
                      ]}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Categories Section */}
            {categories && categories.length > 0 && (
              <View style={styles.filterSectionContainer}>
                <Text style={styles.filterSectionTitle}>Categories</Text>
                <View style={styles.categoryFilterGrid}>
                  {categories.map((category) => {
                    const isSelected = selectedCategory === category.id;
                    return (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.categoryFilterItem,
                          isSelected && styles.categoryFilterItemActive,
                        ]}
                        onPress={() => {
                          onCategoryChange(isSelected ? undefined : category.id);
                        }}
                      >
                        <Text style={styles.categoryFilterIcon}>{category.icon}</Text>
                        <Text
                          style={[
                            styles.categoryFilterText,
                            isSelected && styles.categoryFilterTextActive,
                          ]}
                          numberOfLines={1}
                        >
                          {category.name}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark-circle" size={16} color="#fff" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Sort By Section */}
            <View style={styles.filterSectionContainer}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              <View style={styles.sortFilterOptions}>
                {SORT_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.sortFilterOption,
                      sortBy === option.value && styles.sortFilterOptionActive,
                    ]}
                    onPress={() => onSortChange(option.value)}
                  >
                    <Ionicons
                      name={option.icon as any}
                      size={20}
                      color={sortBy === option.value ? '#fff' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.sortFilterText,
                        sortBy === option.value && styles.sortFilterTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                    {sortBy === option.value && (
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.filterActions}>
            <TouchableOpacity style={styles.clearButton} onPress={onClearAll}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={onClose}>
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  filterSectionContainer: {
    marginBottom: 28,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  radiusOptions: {
    gap: 10,
  },
  radiusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  radiusOptionActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  radiusOptionContent: {
    flex: 1,
  },
  radiusOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 2,
  },
  radiusOptionTextActive: {
    color: '#fff',
  },
  radiusOptionSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  radiusOptionSubtitleActive: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  serviceTypeOptions: {
    gap: 10,
  },
  serviceTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  serviceTypeOptionActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  serviceTypeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  serviceTypeTextActive: {
    color: '#fff',
  },
  categoryFilterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryFilterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: '47%',
  },
  categoryFilterItemActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  categoryFilterIcon: {
    fontSize: 20,
  },
  categoryFilterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  categoryFilterTextActive: {
    color: '#fff',
  },
  sortFilterOptions: {
    gap: 10,
  },
  sortFilterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  sortFilterOptionActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  sortFilterText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  sortFilterTextActive: {
    color: '#fff',
  },
  filterActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
  },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
});
