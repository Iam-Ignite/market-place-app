import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ExploreHeaderProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onFilterPress: () => void;
  style?: any;
}

export function ExploreHeader({
  searchQuery,
  onSearchChange,
  onFilterPress,
}: ExploreHeaderProps) {
  return (
    <View style={styles.headerContainer}>
      {/* Header */}
      <View style={styles.headerContent}>
        <View style={styles.topHeader}>
          <View style={styles.userSection}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={24} color="#3B82F6" />
            </View>
            <View style={styles.greetingSection}>
              <Text style={styles.greeting}>Hi, Aaron 👋</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location" size={14} color="#64748B" />
                <Text style={styles.locationText}>Brooklyn, New York</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={22} color="#1F2937" />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={22} color="#3B82F6" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search services, salons, restaurants..."
              value={searchQuery}
              onChangeText={onSearchChange}
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              style={styles.filterIconButton}
              onPress={onFilterPress}
            >
              <Ionicons name="options" size={22} color="#3B82F6" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Quick Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickFilters}
        style={styles.quickFiltersContainer}
      >
        {['All', 'Nearby', 'Top Rated', 'New'].map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.quickFilterChip,
              filter === 'All' && styles.quickFilterChipActive,
            ]}
          >
            <Text
              style={[
                styles.quickFilterText,
                filter === 'All' && styles.quickFilterTextActive,
              ]}
            >
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#FFFFFF',
  },
  headerContent: {
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: '#FFFFFF',
    
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingSection: {
    gap: 4,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    letterSpacing: -0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  notificationButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  searchBarContainer: {
    marginTop: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '400',
  },
  filterIconButton: {
    padding: 4,
  },
  quickFiltersContainer: {
    marginBottom: 16,
  },
  quickFilters: {
    paddingHorizontal: 10,
    gap: 10,
  },
  quickFilterChip: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickFilterChipActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  quickFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  quickFilterTextActive: {
    color: '#FFFFFF',
  },
});
