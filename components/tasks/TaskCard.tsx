import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task, Project, User } from '@/types';
import { COLORS } from '@/utils/constants';
import { Avatar } from '@/components/ui/Avatar';
import { FONTS, SPACING, SIZES } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface TaskCardProps {
  task: Task;
  project?: Project;
  assignee?: User;
  onPress: () => void;
  onLongPress?: () => void;
}

export function TaskCard({ task, project, assignee, onPress, onLongPress }: TaskCardProps) {
  // Use project color for left border (like web platform)
  const borderColor = project?.color || COLORS.text.light;

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Urgent tasks have red border like web platform
  const isUrgent = task.priority === 'urgent';

  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        isUrgent && styles.urgentCard
      ]} 
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={400}
      activeOpacity={0.7}
    >
      {/* Priority & Blocked badges */}
      {(task.priority === 'urgent' || task.isBlocked) && (
        <View style={styles.badgesRow}>
          {task.priority === 'urgent' && (
            <View style={[styles.badge, styles.urgentBadge]}>
              <Ionicons name="alert-circle-outline" size={s(12)} color={COLORS.priority.urgent} />
              <Text style={styles.urgentText}>URGENT</Text>
            </View>
          )}
          {task.isBlocked && (
            <View style={[styles.badge, styles.blockedBadge]}>
              <Ionicons name="ban-outline" size={s(12)} color={COLORS.priority.urgent} />
              <Text style={styles.blockedText}>BLOCKED</Text>
            </View>
          )}
        </View>
      )}

      {/* Title */}
      <Text style={styles.title} numberOfLines={2}>
        {task.title || 'Untitled Task'}
      </Text>

      {/* Project */}
      {project && (
        <View style={styles.projectRow}>
          <View style={[styles.projectDot, { backgroundColor: project.color }]} />
          <Text style={styles.projectName} numberOfLines={1}>{project.name}</Text>
        </View>
      )}

      {/* Footer: Assignee & Due Date */}
      <View style={styles.footer}>
        <View style={styles.assigneeRow}>
          {assignee && assignee.name && (
            <>
              <Avatar name={assignee.name} size="sm" />
              <Text style={styles.assigneeName} numberOfLines={1}>
                {assignee.name.split(' ')[0]}...
              </Text>
            </>
          )}
        </View>

        {task.deadline && (
          <View style={styles.dueDateRow}>
            <Ionicons name="calendar-outline" size={s(14)} color={COLORS.text.light} />
            <Text style={styles.dueDate}>{formatDate(task.deadline)}</Text>
          </View>
        )}
      </View>

      {/* Left color indicator - project color like web platform */}
      <View style={[styles.leftIndicator, { backgroundColor: borderColor }]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    paddingLeft: SPACING.md + s(6), // Extra padding for left indicator
    marginBottom: SPACING.sm,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    // Urgent border on top, right, bottom only (not left - left shows project color)
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 0,
    borderColor: 'transparent',
    minHeight: s(80), // Ensure minimum height for visibility
  },
  urgentCard: {
    borderColor: COLORS.priority.urgent,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
  },
  leftIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: s(4),
    borderTopLeftRadius: s(12),
    borderBottomLeftRadius: s(12),
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: s(4),
    borderRadius: s(6),
    gap: s(4),
  },
  urgentBadge: {
    backgroundColor: `${COLORS.priority.urgent}15`,
    borderWidth: 1,
    borderColor: `${COLORS.priority.urgent}30`,
  },
  urgentText: {
    fontSize: FONTS.caption,
    fontWeight: '700',
    color: COLORS.priority.urgent,
  },
  blockedBadge: {
    backgroundColor: `${COLORS.priority.urgent}15`,
    borderWidth: 1,
    borderColor: `${COLORS.priority.urgent}30`,
  },
  blockedText: {
    fontSize: FONTS.caption,
    fontWeight: '700',
    color: COLORS.priority.urgent,
  },
  title: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
    lineHeight: FONTS.body * 1.4,
    minHeight: FONTS.body * 1.4, // Ensure title is always visible
  },
  projectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  projectDot: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
    marginRight: SPACING.xs,
  },
  projectName: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assigneeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  assigneeName: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  dueDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
  },
  dueDate: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
  },
});
