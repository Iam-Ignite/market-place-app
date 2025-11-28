import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/src/components/ui/Button';
import { UserRole } from '@/src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

interface RoleCard {
  role: UserRole;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  color: string;
}

const ROLES: RoleCard[] = [
  {
    role: 'customer',
    icon: 'person',
    title: "I'm a Customer",
    description: 'Find and book local services near you',
    color: '#3B82F6', // Blue
  },
  {
    role: 'provider',
    icon: 'business',
    title: "I'm a Service Provider",
    description: 'List my business and connect with customers',
    color: '#10B981', // Green
  },
];

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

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
      <View style={styles.content}>
        <Text style={styles.title}>How will you use the app?</Text>
        <Text style={styles.subtitle}>
          Choose your role to get started with the right experience
        </Text>

        <View style={styles.rolesContainer}>
          {ROLES.map((roleCard) => (
            <TouchableOpacity
              key={roleCard.role}
              style={[
                styles.roleCard,
                selectedRole === roleCard.role && styles.roleCardActive,
                selectedRole === roleCard.role && { borderColor: roleCard.color },
              ]}
              onPress={() => setSelectedRole(roleCard.role)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor:
                      selectedRole === roleCard.role
                        ? `${roleCard.color}20`
                        : '#F3F4F6',
                  },
                ]}
              >
                <Ionicons
                  name={roleCard.icon}
                  size={36}
                  color={selectedRole === roleCard.role ? roleCard.color : '#6B7280'}
                />
              </View>
              <Text style={styles.roleTitle}>{roleCard.title}</Text>
              <Text style={styles.roleDescription}>{roleCard.description}</Text>
              {selectedRole === roleCard.role && (
                <View style={[styles.checkmarkContainer, { backgroundColor: roleCard.color }]}>
                  <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleContinue}
          disabled={!selectedRole}
          fullWidth
        />

        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.loginLinkText}>
            Already have an account? <Text style={styles.loginLinkBold}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 40,
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  rolesContainer: {
    gap: 16,
  },
  roleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  roleCardActive: {
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  roleTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  loginLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 15,
    color: '#6B7280',
  },
  loginLinkBold: {
    color: '#3B82F6',
    fontWeight: '700',
  },
});
