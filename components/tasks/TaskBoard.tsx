import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, ActivityIndicator, Text } from 'react-native';
import { Task, TaskStatus, Project, User } from '@/types';
import { TaskColumn } from './TaskColumn';
import { STATUS_ORDER, COLORS } from '@/utils/constants';
import { SPACING, SCREEN_PADDING } from '@/constants/layout';
import { wp, hp, isTablet, s } from '@/utils/responsive';

interface TaskBoardProps {
  tasks: Task[];
  projects: Project[];
  users: User[];
  onTaskPress: (task: Task) => void;
  onTaskLongPress?: (task: Task) => void;
  visibleStatuses?: TaskStatus[];
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function TaskBoard({
  tasks,
  projects,
  users,
  onTaskPress,
  onTaskLongPress,
  visibleStatuses = STATUS_ORDER,
  onRefresh,
  refreshing = false,
}: TaskBoardProps) {
  const getTasksByStatus = (status: TaskStatus) => 
    tasks.filter(task => task.status === status);

  const columnWidth = isTablet ? s(280) : wp(85);
  const snapInterval = columnWidth + SPACING.md;

  return (
    <View style={styles.container}>
      {/* Refresh indicator at top */}
      {refreshing && (
        <View style={styles.refreshIndicator}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.refreshText}>Updating...</Text>
        </View>
      )}
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
        snapToInterval={snapInterval}
        snapToAlignment="start"
        decelerationRate="fast"
      >
        {visibleStatuses.map(status => (
          <TaskColumn
            key={status}
            status={status}
            tasks={getTasksByStatus(status)}
            projects={projects}
            users={users}
            onTaskPress={onTaskPress}
            onTaskLongPress={onTaskLongPress}
            columnWidth={columnWidth}
            onRefresh={onRefresh}
            refreshing={refreshing}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: SPACING.sm,
  },
  refreshIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  refreshText: {
    fontSize: s(12),
    color: COLORS.primary,
  },
});
