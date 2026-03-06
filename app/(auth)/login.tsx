import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Button, Input, Card } from '@/components/ui';
import { useAuthStore } from '@/store';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SIZES, SCREEN_PADDING } from '@/constants/layout';
import { s, hp } from '@/utils/responsive';

export default function LoginScreen() {
  const { login, isLoading, error, logout } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  // Clear cache before login
  const handleClearCache = async () => {
    try {
      await AsyncStorage.clear();
      await logout();
      setLocalError('');
      console.log('Cache cleared');
    } catch (e) {
      console.error('Error clearing cache:', e);
    }
  };

  const handleLogin = async () => {
    setLocalError('');
    
    if (!email.trim() || !password.trim()) {
      setLocalError('Please enter email and password');
      return;
    }

    const success = await login(email.trim(), password);
    
    if (success) {
      const user = useAuthStore.getState().user;
      console.log('Login successful, user:', user);
      console.log('User role:', user?.role);
      
      // 'founder' role is admin
      if (user?.role === 'founder') {
        console.log('Redirecting to admin board');
        router.replace('/(admin)/board');
      } else {
        console.log('Redirecting to worker board');
        router.replace('/(worker)/board');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo/Header Section */}
          <View style={styles.headerSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoIcon}>✓</Text>
            </View>
            <Text style={styles.title}>TaskFlow</Text>
            <Text style={styles.subtitle}>Team Task Management</Text>
          </View>

          {/* Login Form */}
          <Card style={styles.formCard} variant="elevated">
            <Text style={styles.formTitle}>Welcome Back</Text>
            <Text style={styles.formSubtitle}>Sign in to your account</Text>

            <View style={styles.form}>
              <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />

              <Input
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                showPasswordToggle
                secureTextEntry
              />

              {(error || localError) && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error || localError}</Text>
                </View>
              )}

              <Button
                title={isLoading ? 'Signing in...' : 'Sign In'}
                onPress={handleLogin}
                loading={isLoading}
                fullWidth
                size="lg"
              />
            </View>

            {/* Clear Cache Button */}
            <View style={styles.demoSection}>
              <Button
                title="Clear Cache & Retry"
                variant="outline"
                size="sm"
                onPress={handleClearCache}
              />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SCREEN_PADDING,
    justifyContent: 'center',
    minHeight: hp(85),
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  logoContainer: {
    width: s(72),
    height: s(72),
    borderRadius: s(18),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: s(8) },
    shadowOpacity: 0.3,
    shadowRadius: s(16),
    elevation: 8,
  },
  logoIcon: {
    fontSize: s(36),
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
  },
  formCard: {
    padding: SPACING.xl,
  },
  formTitle: {
    fontSize: FONTS.h2,
    fontWeight: '600',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  formSubtitle: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  form: {
    gap: SPACING.sm,
  },
  errorContainer: {
    backgroundColor: `${COLORS.urgent}15`,
    padding: SPACING.md,
    borderRadius: SIZES.input.borderRadius,
    marginBottom: SPACING.sm,
  },
  errorText: {
    color: COLORS.urgent,
    fontSize: FONTS.bodySmall,
    textAlign: 'center',
  },
  demoSection: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  demoTitle: {
    fontSize: FONTS.caption,
    fontWeight: '600',
    color: COLORS.text.light,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  demoCredentials: {
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: s(8),
    gap: SPACING.sm,
  },
  demoItem: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  demoRole: {
    fontSize: FONTS.caption,
    fontWeight: '600',
    color: COLORS.text.secondary,
    minWidth: s(55),
  },
  demoEmail: {
    fontSize: FONTS.caption,
    color: COLORS.text.primary,
  },
  demoPassword: {
    fontSize: FONTS.captionSmall,
    color: COLORS.text.light,
    marginTop: SPACING.xs,
  },
});
