import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Button } from '@/components/ui';
import { Project, Task } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { calculateCompletionRate } from '@/utils/helpers';

interface ProjectCardProps {
  project: Project;
  tasks: Task[];
  onEdit?: () => void;
  onArchive?: () => void;
  readOnly?: boolean;
}

export function ProjectCard({
  project,
  tasks,
  onEdit,
  onArchive,
  readOnly = false,
}: ProjectCardProps) {
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const doneTasks = projectTasks.filter(t => t.status === 'done').length;
  const activeTasks = projectTasks.filter(
    t => t.status !== 'done' && t.status !== 'backlog'
  ).length;
  const progress = calculateCompletionRate(doneTasks, projectTasks.length);

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.colorIndicator, { backgroundColor: project.color }]} />
        <View style={styles.titleSection}>
          <Text style={styles.projectName}>{project.name}</Text>
          {project.description && (
            <Text style={styles.description} numberOfLines={1}>
              {project.description}
            </Text>
          )}
        </View>
        <Text style={styles.progressText}>{progress}%</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress}%`, backgroundColor: project.color },
          ]}
        />
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{projectTasks.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: COLORS.status.in_progress }]}>{activeTasks}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: COLORS.success }]}>{doneTasks}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
      </View>

      {/* Actions */}
      {!readOnly && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={onEdit}>
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.archiveBtn]} onPress={onArchive}>
            <Text style={styles.archiveText}>Archive</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  colorIndicator: {
    width: s(4),
    height: s(32),
    borderRadius: s(2),
    marginRight: SPACING.md,
  },
  titleSection: {
    flex: 1,
  },
  projectName: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  description: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: s(2),
  },
  progressText: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.secondary,
  },
  progressBar: {
    height: s(4),
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(2),
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: s(2),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: s(20),
    fontWeight: '700',
    color: COLORS.text.primary,
  },
  statLabel: {
    fontSize: s(13),
    color: COLORS.text.light,
    marginTop: s(2),
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary + '15',
    borderRadius: s(8),
    alignItems: 'center',
  },
  actionText: {
    fontSize: s(15),
    fontWeight: '600',
    color: COLORS.primary,
  },
  archiveBtn: {
    backgroundColor: COLORS.text.light + '15',
  },
  archiveText: {
    fontSize: s(15),
    fontWeight: '600',
    color: COLORS.text.secondary,
  },
});
