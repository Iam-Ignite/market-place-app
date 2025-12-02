import { create } from 'zustand';
import * as ExpoLocation from 'expo-location';

interface LocationState {
  location: {
    latitude: number;
    longitude: number;
  } | null;
  hasPermission: boolean | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  requestPermission: () => Promise<boolean>;
  getCurrentLocation: () => Promise<{ latitude: number; longitude: number } | null>;
  setLocation: (latitude: number, longitude: number) => void;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  location: null,
  hasPermission: null,
  isLoading: false,
  error: null,

  requestPermission: async () => {
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      const hasPermission = status === 'granted';
      set({ hasPermission });

      if (hasPermission) {
        await get().getCurrentLocation();
      }

      return hasPermission;
    } catch (error) {
      console.error('Error requesting location permission:', error);
      set({ hasPermission: false, error: 'Failed to request permission' });
      return false;
    }
  },

  getCurrentLocation: async () => {
    set({ isLoading: true, error: null });

    try {
      const location = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.Balanced,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      set({
        location: coords,
        isLoading: false,
      });

      return coords;
    } catch (error: any) {
      console.error('Error getting location:', error);
      const errorMessage = error.message || 'Failed to get location. Please ensure location services are enabled.';
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  setLocation: (latitude, longitude) => {
    set({ location: { latitude, longitude } });
  },
}));
