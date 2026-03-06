import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from '@/components/ui';
import { Project, Task } from '@/types';
import { COLORS } from '@/utils/constants';
import { SIZES, FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { calculateCompletionRate } from '@/utils/helpers';
import { Ionicons } from '@expo/vector-icons';

interface ProjectsOverviewProps {
  projects: Project[];
  tasks: Task[];
}

export function ProjectsOverview({ projects, tasks }: ProjectsOverviewProps) {
  const activeProjects = projects.filter(p => p.isActive);

  const renderProjectCard = (item: Project) => {
    const projectTasks = tasks.filter(t => t.projectId === item.id);
    const doneTasks = projectTasks.filter(t => t.status === 'done').length;
    const progress = calculateCompletionRate(doneTasks, projectTasks.length);

    return (
      <View key={item.id} style={styles.projectCard}>
        {/* Header with name and progress */}
        <View style={styles.projectHeader}>
          <View style={styles.nameRow}>
            <View style={[styles.colorDot, { backgroundColor: item.color }]} />
            <Text style={styles.projectName} numberOfLines={1}>{item.name}</Text>
          </View>
          <Text style={styles.progressPercent}>{progress}%</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${progress}%`, backgroundColor: item.color }
            ]} 
          />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <Text style={styles.taskCount}>
            {doneTasks} / {projectTasks.length} tasks
          </Text>
          <Text style={[styles.doneCount, { color: COLORS.success }]}>
            {doneTasks} done
          </Text>
        </View>
      </View>
    );
  };

  return (
    <Card style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Ionicons name="folder-open-outline" size={s(20)} color={COLORS.text.primary} />
        <Text style={styles.sectionTitle}>Projects Overview</Text>
      </View>

      {/* Projects Grid - 2 columns */}
      <View style={styles.grid}>
        {activeProjects.map(renderProjectCard)}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.lg,
    marginHorizontal: SCREEN_PADDING,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  projectCard: {
    width: '48%',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  colorDot: {
    width: s(10),
    height: s(10),
    borderRadius: s(5),
  },
  projectName: {
    flex: 1,
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  progressPercent: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.secondary,
  },
  progressBar: {
    height: s(4),
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(2),
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: s(2),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskCount: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
  },
  doneCount: {
    fontSize: FONTS.caption,
    fontWeight: '600',
  },
});
