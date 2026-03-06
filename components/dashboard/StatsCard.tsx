import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon?: string;
  color?: string;
  subtitle?: string;
  style?: ViewStyle;
}

export function StatsCard({
  title,
  value,
  color = COLORS.primary,
  subtitle,
  style,
}: StatsCardProps) {
  return (
    <View style={[styles.card, style]}>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    alignItems: 'center',
  },
  value: {
    fontSize: FONTS.h1,
    fontWeight: '700',
    marginBottom: s(2),
  },
  title: {
    fontSize: FONTS.caption,
    fontWeight: '500',
    color: COLORS.text.secondary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
    marginTop: s(2),
    textAlign: 'center',
  },
});
