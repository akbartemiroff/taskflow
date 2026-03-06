import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

export default function IndexScreen() {
  const { user, isAuthenticated } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Wait for hydration from AsyncStorage
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Show loading while hydrating
  if (!isReady) {
    return (
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoIcon}>✓</Text>
        </View>
        <Text style={styles.title}>TaskFlow</Text>
        <Text style={styles.subtitle}>Loading...</Text>
        <ActivityIndicator 
          size="large" 
          color={COLORS.primary} 
          style={styles.loader}
        />
      </View>
    );
  }

  // Redirect based on auth state
  if (isAuthenticated && user) {
    // Founder role is admin
    if (user.role === 'founder') {
      return <Redirect href="/(admin)/board" />;
    } else {
      return <Redirect href="/(worker)/board" />;
    }
  }

  // Not authenticated - go to login
  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  logoContainer: {
    width: s(80),
    height: s(80),
    borderRadius: s(20),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: s(8) },
    shadowOpacity: 0.3,
    shadowRadius: s(16),
    elevation: 8,
  },
  logoIcon: {
    fontSize: s(40),
    color: '#FFFFFF',
  },
  title: {
    fontSize: FONTS.statValueLarge,
    fontWeight: '700',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xxxl,
  },
  loader: {
    marginTop: SPACING.lg,
  },
});
