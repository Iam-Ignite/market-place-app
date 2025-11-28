import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/src/components/ui/Button';
import { UserRole } from '@/src/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

interface RoleCard {
  role: UserRole;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  gradient: [string, string];
  tagline: string;
  features: string[];
  stats: { label: string; value: string }[];
  badge?: { text: string; icon: keyof typeof Ionicons.glyphMap };
}

const ROLES: RoleCard[] = [
  {
    role: 'customer',
    icon: 'person',
    title: "I'm a Customer",
    description: 'Discover and book services in your area',
    gradient: ['#3B82F6', '#2563EB'] as const,
    tagline: 'Great for individuals who want vetted professionals fast',
    features: ['Browse services', 'Book appointments', 'Track orders'],
    stats: [
      { label: 'Avg. rating', value: '4.9/5' },
      { label: 'Providers nearby', value: '120+' },
    ],
    badge: { text: 'Recommended', icon: 'sparkles' },
  },
  {
    role: 'provider',
    icon: 'business',
    title: "I'm a Service Provider",
    description: 'Manage your business and connect with customers',
    gradient: ['#10B981', '#059669'] as const,
    tagline: 'Perfect if you want powerful tools to grow your bookings',
    features: ['List services', 'Manage bookings', 'Grow your business'],
    stats: [
      { label: 'Avg. bookings', value: '+36%' },
      { label: 'Payout speed', value: '24h' },
    ],
  },
];

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [scaleAnims] = useState(ROLES.map(() => new Animated.Value(1)));

  const handleCardPress = (role: UserRole, index: number) => {
    Animated.sequence([
      Animated.timing(scaleAnims[index], {
        toValue: 0.97,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnims[index], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole) {
      router.push({
        pathname: '/(auth)/signup',
        params: { role: selectedRole },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logoText}>LocalPro</Text>
        <Text style={styles.subtitle}>Choose your role to get started</Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Select Your Role</Text>

        <View style={styles.rolesContainer}>
          {ROLES.map((roleCard, index) => {
            const isSelected = selectedRole === roleCard.role;

            return (
              <Animated.View
                key={roleCard.role}
                style={{ transform: [{ scale: scaleAnims[index] }], marginBottom: 4 }}
              >
                <TouchableOpacity
                  style={[styles.roleCard, isSelected && styles.roleCardActive]}
                  onPress={() => handleCardPress(roleCard.role, index)}
                  activeOpacity={0.9}
                >
                  {isSelected && (
                    <LinearGradient
                      colors={roleCard.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.gradientOverlay}
                    />
                  )}

                  <View style={styles.cardContent}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.iconStack}>
                        <View style={[styles.iconContainer, isSelected && styles.iconContainerActive]}>
                          {isSelected ? (
                            <LinearGradient colors={roleCard.gradient} style={styles.iconGradient}>
                              <Ionicons name={roleCard.icon} size={32} color="#FFFFFF" />
                            </LinearGradient>
                          ) : (
                            <Ionicons name={roleCard.icon} size={32} color="#1F2937" />
                          )}
                        </View>

                        {roleCard.badge && (
                          <View style={[styles.badge, isSelected && styles.badgeActive]}>
                            <Ionicons
                              name={roleCard.badge.icon}
                              size={16}
                              color={isSelected ? '#0B1220' : '#2563EB'}
                            />
                            <Text style={[styles.badgeText, isSelected && styles.badgeTextActive]}>
                              {roleCard.badge.text}
                            </Text>
                          </View>
                        )}
                        {roleCard.stats.length > 0 && (
                          <View style={styles.statsGrid}>
                            {roleCard.stats.map((stat) => (
                              <View key={stat.label} style={[styles.statCard, isSelected && styles.statCardActive]}>
                                <Text style={[styles.statValue, isSelected && styles.statValueActive]}>{stat.value}</Text>
                                <Text style={[styles.statLabel, isSelected && styles.statLabelActive]}>{stat.label}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>

                      <View style={styles.cardAccent}>
                        <LinearGradient
                          colors={roleCard.gradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.accentGradient}
                        />
                      </View>
                    </View>

                    <View style={styles.textContent}>
                      <Text style={[styles.roleTitle, isSelected && styles.roleTitleActive]}>
                        {roleCard.title}
                      </Text>
                      <Text style={[styles.roleDescription, isSelected && styles.roleDescriptionActive]}>
                        {roleCard.description}
                      </Text>
                      <Text style={[styles.roleTagline, isSelected && styles.roleTaglineActive]}>
                        {roleCard.tagline}
                      </Text>
                    </View>

                    <View style={styles.featuresContainer}>
                      {roleCard.features.map((feature, idx) => (
                        <View
                          key={idx}
                          style={[styles.featureItem, isSelected && styles.featureItemActive]}
                        >
                          <Ionicons
                            name="checkmark"
                            size={14}
                            color={isSelected ? '#FFFFFF' : roleCard.gradient[0]}
                          />
                          <Text style={[styles.featureText, isSelected && styles.featureTextActive]}>{feature}</Text>
                        </View>
                      ))}
                    </View>

                    <View style={[styles.cardFooter, isSelected && styles.cardFooterActive]}>
                      <View style={[styles.footerIndicator, isSelected && styles.footerIndicatorActive]} />
                      <Text style={[styles.footerText, isSelected && styles.footerTextActive]}>
                        Tap to see more onboarding tips
                      </Text>
                      <Ionicons
                        name="arrow-forward-circle"
                        size={22}
                        color={isSelected ? '#FFFFFF' : '#9CA3AF'}
                      />
                    </View>

                    {isSelected && (
                      <View style={styles.checkmarkContainer}>
                        <Ionicons name="checkmark-circle" size={28} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>

        <View style={styles.infoContainer}>
          <Ionicons name="information-circle-outline" size={20} color="#6B7280" />
          <Text style={styles.infoText}>You can switch roles anytime in settings</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Continue" onPress={handleContinue} disabled={!selectedRole} fullWidth />
        <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.loginLinkText}>
            Already have an account? <Text style={styles.loginLinkBold}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    paddingTop: 20,
    paddingBottom: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 8,
  },
  logoText: { fontSize: 28, fontWeight: '800', color: '#111827', letterSpacing: -0.5 },
  title: { fontSize: 34, fontWeight: '800', color: '#111827', marginBottom: 6 },
  subtitle: { fontSize: 16, color: '#6B7280', fontWeight: '500', textAlign: 'center' },
  content: { flex: 1, paddingHorizontal: 24 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#6B7280', textTransform: 'uppercase', marginBottom: 16 },
  rolesContainer: { gap: 20 },
  roleCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  roleCardActive: {
    borderColor: 'transparent',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  gradientOverlay: { ...StyleSheet.absoluteFillObject, opacity: 0.95 },
  cardContent: {
    padding: 24,
    position: 'relative',
    gap: 18,
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  iconStack: { gap: 12 },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  iconContainerActive: { backgroundColor: 'transparent' },
  iconGradient: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
  },
  badgeActive: { backgroundColor: 'rgba(255, 255, 255, 0.25)' },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#2563EB', textTransform: 'uppercase' },
  badgeTextActive: { color: '#0B1220' },
  statsGrid: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', marginTop: 4 },
  statCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: 92,
  },
  statCardActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  statValue: { fontSize: 17, fontWeight: '700', color: '#111827' },
  statValueActive: { color: '#FFFFFF' },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  statLabelActive: { color: 'rgba(255, 255, 255, 0.8)' },
  textContent: { flex: 1, gap: 8 },
  roleTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 6 },
  roleTitleActive: { color: '#FFFFFF' },
  roleDescription: { fontSize: 15, color: '#6B7280', lineHeight: 21 },
  roleDescriptionActive: { color: '#FFFFFF', opacity: 0.9 },
  roleTagline: { fontSize: 14, color: '#4B5563', fontWeight: '500' },
  roleTaglineActive: { color: 'rgba(255, 255, 255, 0.85)' },
  featuresContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#EEF2FF',
  },
  featureItemActive: { backgroundColor: 'rgba(255, 255, 255, 0.18)' },
  featureText: { fontSize: 13, color: '#1F2937', fontWeight: '600' },
  featureTextActive: { color: '#FFFFFF', opacity: 0.95 },
  cardAccent: {
    width: 6,
    height: 64,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  accentGradient: { flex: 1 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 4,
  },
  cardFooterActive: { borderTopColor: 'rgba(255, 255, 255, 0.35)' },
  footerIndicator: { width: 36, height: 3, borderRadius: 999, backgroundColor: '#D1D5DB' },
  footerIndicatorActive: { backgroundColor: 'rgba(255, 255, 255, 0.8)' },
  footerText: { flex: 1, marginLeft: 12, fontSize: 13, color: '#6B7280', fontWeight: '500' },
  footerTextActive: { color: 'rgba(255, 255, 255, 0.85)' },
  checkmarkContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, padding: 16, backgroundColor: '#F9FAFB', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  infoText: { fontSize: 14, color: '#6B7280', flex: 1 },
  footer: { padding: 24, paddingBottom: 32, borderTopWidth: 1, borderTopColor: '#F3F4F6', backgroundColor: '#FFFFFF' },
  loginLink: { marginTop: 16, alignItems: 'center', paddingVertical: 8 },
  loginLinkText: { fontSize: 15, color: '#6B7280' },
  loginLinkBold: { color: '#3B82F6', fontWeight: '700' },
});
