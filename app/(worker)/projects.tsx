import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ProjectCard } from '@/components/projects';
import { StatsCard } from '@/components/dashboard';
import { Header } from '@/components/ui';
import { useProjectsStore, useTasksStore, useAuthStore } from '@/store';
import { Project } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';

export default function WorkerProjectsScreen() {
  const { user } = useAuthStore();
  const { getActiveProjects, fetchProjects } = useProjectsStore();
  const { tasks, fetchTasks } = useTasksStore();
  const [refreshing, setRefreshing] = useState(false);

  // Load data on mount
  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, []);

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchProjects(), fetchTasks()]);
    setRefreshing(false);
  }, [fetchProjects, fetchTasks]);

  const activeProjects = getActiveProjects();
  
  const myTasks = tasks.filter(t => t.assigneeId === user?.id);
  const myActiveTasks = myTasks.filter(t => t.status !== 'done' && t.status !== 'backlog').length;
  const myCompletedTasks = myTasks.filter(t => t.status === 'done').length;

  const renderProject = ({ item }: { item: Project }) => (
    <ProjectCard project={item} tasks={tasks} readOnly />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <Header 
        title="Projects" 
        subtitle="View all projects"
        variant="default"
      />

      <FlatList
        data={activeProjects}
        renderItem={renderProject}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.statsSection}>
            <View style={styles.statsRow}>
              <StatsCard title="Projects" value={activeProjects.length} icon="📁" color={COLORS.primary} />
              <StatsCard title="My Tasks" value={myActiveTasks} icon="⚡" color={COLORS.status.in_progress} />
              <StatsCard title="Completed" value={myCompletedTasks} icon="✅" color={COLORS.success} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📁</Text>
            <Text style={styles.emptyTitle}>No projects</Text>
            <Text style={styles.emptyText}>Projects will appear here</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  listContent: {
    padding: SCREEN_PADDING,
    paddingBottom: SPACING.xxxl,
  },
  statsSection: {
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl * 2,
  },
  emptyIcon: {
    fontSize: s(48),
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    textAlign: 'center',
  },
});
