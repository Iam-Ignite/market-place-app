import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  Text,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/src/api/trpc';
import { useLocationStore } from '@/src/store/locationStore';
import { ServiceCard } from '@/src/components/features/ServiceCard';
import { calculateDistance } from '@/src/utils/distance';
import { ServiceWithProvider } from '@/src/types';
import { useDebounce } from '@/src/hooks/useDebounce';
import { ExploreHeader } from './explore/ExploreHeader';
import { EmptyState } from './explore/EmptyState';
import { SortModal } from './explore/SortModal';
import { FilterModal } from './explore/FilterModal';
import { MapMarker } from './explore/MapMarker';
import { ProviderDetailCard } from './explore/ProviderDetailCard';
import { HorizontalProviderList } from './explore/HorizontalProviderList';
import { customMapStyle } from './explore/mapStyles';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

export default function ExploreScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const { location, hasPermission, requestPermission } = useLocationStore();

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedServiceType, setSelectedServiceType] = useState<'all' | 'shop' | 'personal'>('all');
  const [sortBy, setSortBy] = useState<'distance' | 'price' | 'rating' | 'popularity'>('distance');
  const [selectedRadius, setSelectedRadius] = useState<number | undefined>(undefined); // undefined = show all
  const [showSortModal, setShowSortModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<ServiceWithProvider | null>(null);
  const [region, setRegion] = useState<Region | undefined>(undefined);
  const [scrollIndex, setScrollIndex] = useState(0);

  // Debounce search query to avoid excessive API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Fetch categories
  const { data: categories } = trpc.category.getAll.useQuery();

  // Fetch services feed
  const {
    data: servicesData,
    isLoading: isLoadingServices,
    refetch: refetchServices,
    isRefetching: isRefetchingServices,
    error: servicesError,
  } = trpc.provider.getAllServices.useQuery({
    latitude: location?.latitude || 4.8156, // Default to Port Harcourt if no location
    longitude: location?.longitude || 7.0498,
    radius: selectedRadius, // undefined = show all, number = filter by distance
    category: selectedCategory,
    serviceType: selectedServiceType === 'all' ? undefined : selectedServiceType,
    searchQuery: debouncedSearchQuery, // Use debounced value
    sortBy,
    limit: viewMode === 'map' ? 100 : 50, // Show more providers on map
  });

  const services = servicesData?.services || [];
  const isLoading = isLoadingServices;
  const isRefetching = isRefetchingServices;
  const refetch = refetchServices;

  // Set initial region when location is available
  useEffect(() => {
    if (location && !region) {
      setRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      });
    }
  }, [location]);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, []);

  // Debug logging
  useEffect(() => {
    console.log('🔍 Explore Debug:', {
      hasLocation: !!location,
      location,
      isLoading,
      servicesCount: services.length,
      totalServices: servicesData?.total,
      hasMore: servicesData?.hasMore,
      error: servicesError?.message,
    });
  }, [location, isLoading, services.length, servicesError, servicesData]);

  const handleServicePress = (service: ServiceWithProvider) => {
    router.push(`/provider/${service.providerId}`);
  };

  const handleMarkerPress = (service: ServiceWithProvider) => {
    setSelectedProvider(service);
    // Animate to marker
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: service.latitude,
        longitude: service.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01 * ASPECT_RATIO,
      });
    }
  };

  const handleRecenterPress = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      });
    }
  };

  const handleProviderListScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const cardWidth = width * 0.8 + 12; // 80% of screen width + gap
    const currentIndex = Math.round(contentOffsetX / cardWidth);

    if (currentIndex !== scrollIndex && services[currentIndex]) {
      setScrollIndex(currentIndex);
      const provider = services[currentIndex];

      // Center map on the current provider
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: provider.latitude,
          longitude: provider.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02 * ASPECT_RATIO,
        }, 350);
      }
    }
  };

  const renderServiceItem = ({ item }: { item: ServiceWithProvider }) => {
    const distance = location
      ? calculateDistance(location.latitude, location.longitude, item.latitude, item.longitude)
      : undefined;

    return <ServiceCard service={item} distance={distance} onPress={() => handleServicePress(item)} />;
  };

  if (isLoading && !services.length) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ExploreHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onFilterPress={() => setShowFilterModal(true)}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Finding services near you...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {viewMode === 'list' ? (
        <>
          <FlatList
            data={services}
            renderItem={renderServiceItem}
            keyExtractor={(item) => item.serviceId}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            ListHeaderComponent={
              <ExploreHeader
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onFilterPress={() => setShowFilterModal(true)}
              />
            }
            ListEmptyComponent={
              <EmptyState hasLocation={!!location} onRequestPermission={requestPermission} />
            }
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#3B82F6" />
            }
          />

          {/* Floating Action Button - Switch to Map */}
          <TouchableOpacity
            style={styles.fab}
            onPress={() => setViewMode('map')}
            activeOpacity={0.9}
          >
            <Ionicons name="map" size={24} color="#FFFFFF" />
            <Text style={styles.fabText}>Map</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.mapContainer}>
          {region && (
            <MapView
              ref={mapRef}
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={region}
              showsUserLocation
              showsMyLocationButton={false}
              loadingEnabled
              customMapStyle={customMapStyle}
            >
              {services.map((service) => (
                <Marker
                  key={service.serviceId}
                  coordinate={{
                    latitude: service.latitude,
                    longitude: service.longitude,
                  }}
                  onPress={() => handleMarkerPress(service)}
                >
                  <MapMarker icon={service.category.icon} />
                </Marker>
              ))}
            </MapView>
          )}

          {/* Header overlay on map */}
          <View style={styles.mapHeaderOverlay}>
            <ExploreHeader
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onFilterPress={() => setShowFilterModal(true)}
              style={styles.headerOverlay}
            />
          </View>

          {/* Recenter Button */}
          <TouchableOpacity
            style={[
              styles.recenterButton,
              { bottom: selectedProvider ? 340 : 180 }
            ]}
            onPress={handleRecenterPress}
          >
            <Ionicons name="locate" size={24} color="#3B82F6" />
          </TouchableOpacity>

          {/* Horizontal Scrollable Provider List */}
          {services.length > 0 && (
            <View style={{ bottom: selectedProvider ? 100 : 150 }}>
              <HorizontalProviderList
                services={services}
                onServicePress={handleServicePress}
                onScroll={handleProviderListScroll}
                calculateDistance={calculateDistance}
                userLocation={location}
              />
            </View>
          )}

          {/* Provider Card */}
          {selectedProvider && (
            <ProviderDetailCard
              provider={selectedProvider}
              onClose={() => setSelectedProvider(null)}
              onViewDetails={() => router.push(`/provider/${selectedProvider.providerId}`)}
            />
          )}

          {/* Floating Action Button - Switch to List */}
          <TouchableOpacity
            style={[
              styles.fab,
              { bottom: selectedProvider ? 0 : 175 }
            ]}
            onPress={() => setViewMode('list')}
            activeOpacity={0.9}
          >
            <Ionicons name="list" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* Sort Modal */}
      <SortModal
        visible={showSortModal}
        sortBy={sortBy}
        onClose={() => setShowSortModal(false)}
        onSelectSort={(value) => setSortBy(value)}
      />

      {/* Comprehensive Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        selectedRadius={selectedRadius}
        selectedServiceType={selectedServiceType}
        selectedCategory={selectedCategory}
        sortBy={sortBy}
        categories={categories}
        onClose={() => setShowFilterModal(false)}
        onRadiusChange={setSelectedRadius}
        onServiceTypeChange={setSelectedServiceType}
        onCategoryChange={setSelectedCategory}
        onSortChange={setSortBy}
        onClearAll={() => {
          setSelectedCategory(undefined);
          setSelectedServiceType('all');
          setSelectedRadius(undefined);
          setSortBy('distance');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapHeaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    elevation: 3 ,
  },
  recenterButton: {
    position: 'absolute',
    right: 16,
    width: 48,
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    left: 18,
    width: 50,
    height: 50,
    borderRadius: 32,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerOverlay: {
    paddingHorizontal: 20,
  },
});
