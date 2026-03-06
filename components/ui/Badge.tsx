import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '@/utils/constants';
import { SIZES, FONTS } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  style?: ViewStyle;
  dot?: boolean;
  dotColor?: string;
}

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  style,
  dot,
  dotColor,
}: BadgeProps) {
  const sizeStyles = size === 'sm' ? SIZES.badge.sm : SIZES.badge.md;
  const fontSize = size === 'sm' ? FONTS.badgeSm : FONTS.badge;

  return (
    <View style={[
      styles.base, 
      sizeStyles,
      styles[variant], 
      style
    ]}>
      {dot && (
        <View
          style={[
            styles.dot,
            { backgroundColor: dotColor || getVariantColor(variant) },
          ]}
        />
      )}
      <Text style={[styles.text, styles[`text_${variant}`], { fontSize }]}>
        {label}
      </Text>
    </View>
  );
}

function getVariantColor(variant: string): string {
  switch (variant) {
    case 'primary':
      return COLORS.primary;
    case 'success':
      return COLORS.success;
    case 'warning':
      return COLORS.warning;
    case 'danger':
      return COLORS.urgent;
    case 'info':
      return COLORS.status.todo;
    default:
      return COLORS.text.secondary;
  }
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: s(100),
    alignSelf: 'flex-start',
    gap: s(4),
  },
  
  // Variants
  default: {
    backgroundColor: COLORS.background.secondary,
  },
  primary: {
    backgroundColor: `${COLORS.primary}20`,
  },
  success: {
    backgroundColor: `${COLORS.success}20`,
  },
  warning: {
    backgroundColor: `${COLORS.warning}20`,
  },
  danger: {
    backgroundColor: `${COLORS.urgent}20`,
  },
  info: {
    backgroundColor: `${COLORS.status.todo}20`,
  },
  
  // Dot
  dot: {
    width: s(6),
    height: s(6),
    borderRadius: s(3),
  },
  
  // Text
  text: {
    fontWeight: '500',
  },
  text_default: {
    color: COLORS.text.secondary,
  },
  text_primary: {
    color: COLORS.primary,
  },
  text_success: {
    color: COLORS.success,
  },
  text_warning: {
    color: COLORS.warning,
  },
  text_danger: {
    color: COLORS.urgent,
  },
  text_info: {
    color: COLORS.status.todo,
  },
});
