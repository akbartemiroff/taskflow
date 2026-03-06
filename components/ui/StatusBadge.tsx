import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { TaskStatus } from '@/types';
import { COLORS, STATUS_LABELS } from '@/utils/constants';
import { SIZES, FONTS } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export function StatusBadge({ status, size = 'md', style }: StatusBadgeProps) {
  const color = COLORS.status[status] || COLORS.status.backlog;
  const label = STATUS_LABELS[status];
  const badgeSize = size === 'sm' ? SIZES.badge.sm : SIZES.badge.md;
  const fontSize = size === 'sm' ? FONTS.badgeSm : FONTS.badge;

  return (
    <View
      style={[
        styles.base,
        badgeSize,
        { backgroundColor: `${color}20` },
        style,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { fontSize, color }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: s(100),
    alignSelf: 'flex-start',
    gap: s(6),
  },
  
  dot: {
    width: s(6),
    height: s(6),
    borderRadius: s(3),
  },
  
  text: {
    fontWeight: '500',
  },
});
