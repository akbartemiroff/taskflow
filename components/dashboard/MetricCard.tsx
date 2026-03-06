import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface MetricCardProps {
  title: string;
  value: number | string;
  icon?: string;
  color?: string;
  subtitle?: string;
  gradient?: [string, string];
  style?: ViewStyle;
}

export function MetricCard({
  title,
  value,
  icon,
  color = COLORS.primary,
  subtitle,
  gradient,
  style,
}: MetricCardProps) {
  // If gradient provided, use colorful card style
  if (gradient) {
    return (
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradientCard, style]}
      >
        <View style={styles.gradientHeader}>
          {icon && <Text style={styles.gradientIcon}>{icon}</Text>}
          <Text style={styles.gradientTitle}>{title}</Text>
        </View>
        <Text style={styles.gradientValue}>{value}</Text>
        {subtitle && <Text style={styles.gradientSubtitle}>{subtitle}</Text>}
      </LinearGradient>
    );
  }

  // Default simple card style
  return (
    <View style={[styles.card, style]}>
      <View style={[styles.indicator, { backgroundColor: color }]} />
      <View style={styles.content}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Gradient card styles (colorful)
  gradientCard: {
    borderRadius: s(16),
    padding: SPACING.lg,
    minHeight: s(140),
  },
  gradientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  gradientIcon: {
    fontSize: s(18),
  },
  gradientTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
  },
  gradientValue: {
    fontSize: s(42),
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: SPACING.lg,
  },
  gradientSubtitle: {
    fontSize: FONTS.bodySmall,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  // Simple card styles
  card: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: s(4),
    height: s(32),
    borderRadius: s(2),
    marginRight: SPACING.md,
  },
  content: {
    flex: 1,
  },
  value: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    color: COLORS.text.primary,
  },
  title: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: s(2),
  },
});
