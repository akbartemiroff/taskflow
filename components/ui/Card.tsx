import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '@/utils/constants';
import { SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  children,
  style,
  variant = 'default',
  padding = 'md',
}: CardProps) {
  const getPadding = () => {
    switch (padding) {
      case 'none':
        return 0;
      case 'sm':
        return SPACING.sm;
      case 'lg':
        return SPACING.xl;
      default:
        return SPACING.md;
    }
  };

  return (
    <View style={[
      styles.base, 
      styles[variant], 
      { padding: getPadding() },
      style
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: s(12),
    backgroundColor: COLORS.background.primary,
  },
  default: {},
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: s(2) },
    shadowOpacity: 0.06,
    shadowRadius: s(6),
    elevation: 2,
  },
  outlined: {
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
});
