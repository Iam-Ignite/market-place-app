import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useColorScheme } from 'react-native';
import { TRPCProvider } from '@/src/providers/TRPCProvider';
import { ChatProvider } from '@/src/providers/ChatProvider';
import { useAuthStore } from '@/src/store/authStore';
import { useCartStore } from '@/src/store/cartStore';
import { useNotifications } from '@/src/hooks/useNotifications';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(auth)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  const { loadAuth, isLoading: authLoading } = useAuthStore();
  const { loadCart } = useCartStore();

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    loadAuth();
    loadCart();
  }, []);

  useEffect(() => {
    if (loaded && !authLoading) {
      SplashScreen.hideAsync();
    }
  }, [loaded, authLoading]);

  if (!loaded || authLoading) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TRPCProvider>
        <ChatProvider>
          <RootLayoutNav />
        </ChatProvider>
      </TRPCProvider>
    </GestureHandlerRootView>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, user } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // Initialize notifications
  useNotifications();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';
    const currentRoute = segments[1];

    // Allow onboarding routes to proceed without redirect
    const isOnboardingRoute =
      currentRoute === 'provider-onboarding' ||
      currentRoute === 'business-type-selection' ||
      currentRoute === 'onboarding';

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/welcome');
    } else if (isAuthenticated && inAuthGroup && !isOnboardingRoute) {
      // Only redirect if NOT on an onboarding screen
      switch (user?.role) {
        case 'provider':
          router.replace('/(provider)/dashboard');
          break;
        case 'dispatch':
          router.replace('/(dispatch)/dashboard');
          break;
        case 'customer':
        default:
          router.replace('/(tabs)');
          break;
      }
    }
  }, [isAuthenticated, segments, user]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(provider)" />
        <Stack.Screen name="(dispatch)" />
        <Stack.Screen name="order" />
        <Stack.Screen name="shop/[id]" />
      </Stack>
    </ThemeProvider>
  );
}
