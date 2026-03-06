import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { TaskPriority } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface PriorityBadgeProps {
  priority: TaskPriority;
  style?: ViewStyle;
}

export function PriorityBadge({ priority, style }: PriorityBadgeProps) {
  if (priority === 'normal') return null;

  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>URGENT</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: COLORS.urgent,
    paddingHorizontal: s(6),
    paddingVertical: s(2),
    borderRadius: s(4),
  },
  text: {
    color: '#FFFFFF',
    fontSize: s(9),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
