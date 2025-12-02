import React from 'react';
import { Tabs } from 'expo-router';
import { View, TouchableOpacity, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { trpc } from '@/src/api/trpc';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}) {
  return <Ionicons size={24} {...props} />;
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { data: stats } = trpc.provider.getStats.useQuery({ period: 'today' });
  const { data: provider } = trpc.provider.getMyProfile.useQuery();
  const { data: bookings } = trpc.booking.getProviderBookings.useQuery();

  const pendingOrdersCount = stats?.pendingCount || 0;
  const pendingAppointmentsCount = bookings?.filter((b: any) => b.status === 'pending').length || 0;

  // Determine which business types are enabled
  const enabledTypes = provider?.enabledBusinessTypes || [];
  const hasShop = enabledTypes.includes('shop') || provider?.serviceType === 'shop';
  const hasService = enabledTypes.includes('service') || provider?.serviceType === 'personal';
  const isHybrid = hasShop && hasService;

  return (
    <View style={styles.tabBar}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel ?? options.title ?? route.name;
        const isFocused = state.index === index;

        // Hide tabs based on business type
        if (route.name === 'orders' && !hasShop) return null;
        if (route.name === 'appointments' && !hasService) return null;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}
          >
            <View style={styles.iconContainer}>
              {route.name === 'orders' && pendingOrdersCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{pendingOrdersCount > 99 ? '99+' : pendingOrdersCount}</Text>
                </View>
              )}
              {route.name === 'appointments' && pendingAppointmentsCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{pendingAppointmentsCount > 99 ? '99+' : pendingAppointmentsCount}</Text>
                </View>
              )}
              {options.tabBarIcon?.({
                color: isFocused ? '#3B82F6' : '#8E8E93',
                focused: isFocused
              })}
            </View>
            <Text style={[styles.tabLabel, { color: isFocused ? '#3B82F6' : '#8E8E93' }]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function ProviderLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#8E8E93',
        headerShown: false,
      }}
      initialRouteName="dashboard"
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="home-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color }) => <TabBarIcon name="document-text-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: 'Appointments',
          tabBarIcon: ({ color }) => <TabBarIcon name="calendar-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Products',
          tabBarIcon: ({ color }) => <TabBarIcon name="cube-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'More',
          tabBarIcon: ({ color }) => <TabBarIcon name="ellipsis-horizontal" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    paddingBottom: 8,
    paddingTop: 8,
    height: 70,
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 1,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
