import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Task, TaskStatus, Project, User } from '@/types';
import { TaskCard } from './TaskCard';
import { COLORS, STATUS_LABELS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s, wp, isTablet } from '@/utils/responsive';

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  projects: Project[];
  users: User[];
  onTaskPress: (task: Task) => void;
  onTaskLongPress?: (task: Task) => void;
  columnWidth?: number;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function TaskColumn({
  status,
  tasks,
  projects,
  users,
  onTaskPress,
  onTaskLongPress,
  columnWidth,
  onRefresh,
  refreshing = false,
}: TaskColumnProps) {
  const statusColor = COLORS.status[status];
  const statusLabel = STATUS_LABELS[status];

  const getProject = (projectId: string) => projects.find(p => p.id === projectId);
  const getUser = (userId: string) => users.find(u => u.id === userId);

  const width = columnWidth || (isTablet ? s(280) : wp(85));

  return (
    <View style={[styles.columnContainer, { width }]}>
      {/* Status color line at top */}
      <View style={[styles.statusTopLine, { backgroundColor: statusColor }]} />
      
      {/* Column Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: statusColor }]}>{statusLabel}</Text>
        <Text style={styles.count}>{tasks.length}</Text>
      </View>

      {/* Tasks List */}
      <ScrollView 
        style={styles.taskList}
        showsVerticalScrollIndicator={true}
        contentContainerStyle={styles.taskListContent}
        nestedScrollEnabled={true}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          ) : undefined
        }
      >
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            project={getProject(task.projectId)}
            assignee={getUser(task.assigneeId)}
            onPress={() => onTaskPress(task)}
            onLongPress={onTaskLongPress ? () => onTaskLongPress(task) : undefined}
          />
        ))}

        {tasks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No tasks</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  columnContainer: {
    marginRight: SPACING.md,
    height: '100%',
    backgroundColor: '#F8F9FC',
    borderRadius: s(16),
    overflow: 'hidden',
  },
  statusTopLine: {
    height: s(4),
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  headerTitle: {
    fontSize: FONTS.body,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  count: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.secondary,
  },
  taskList: {
    flex: 1,
    paddingHorizontal: SPACING.sm,
  },
  taskListContent: {
    paddingBottom: SPACING.xl,
  },
  emptyState: {
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.xl,
    alignItems: 'center',
    opacity: 0.5,
  },
  emptyText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.light,
  },
});
