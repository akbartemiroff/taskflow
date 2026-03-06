import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ProjectCard, ProjectModal } from '@/components/projects';
import { StatsCard } from '@/components/dashboard';
import { Button, Header } from '@/components/ui';
import { useProjectsStore, useTasksStore } from '@/store';
import { Project } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';

export default function AdminProjectsScreen() {
  const { projects, getActiveProjects, archiveProject, fetchProjects } = useProjectsStore();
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

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showModal, setShowModal] = useState(false);

  const activeProjects = getActiveProjects();
  const totalTasks = tasks.length;
  const activeTasks = tasks.filter(t => t.status !== 'done' && t.status !== 'backlog').length;

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setShowModal(true);
  };

  const handleArchiveProject = (project: Project) => {
    archiveProject(project.id);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedProject(null);
  };

  const handleCreateNew = () => {
    setSelectedProject(null);
    setShowModal(true);
  };

  const renderProject = ({ item }: { item: Project }) => (
    <ProjectCard
      project={item}
      tasks={tasks}
      onEdit={() => handleEditProject(item)}
      onArchive={() => handleArchiveProject(item)}
    />
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header
        title="Projects"
        subtitle="Manage your projects"
        variant="gradient"
        rightContent={
          <Button title="+ New" size="sm" variant="secondary" onPress={handleCreateNew} />
        }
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
              <StatsCard title="Active" value={activeProjects.length} icon="📁" color={COLORS.primary} />
              <StatsCard title="Total Tasks" value={totalTasks} icon="📋" color={COLORS.status.todo} />
              <StatsCard title="Active Tasks" value={activeTasks} icon="⚡" color={COLORS.status.in_progress} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📁</Text>
            <Text style={styles.emptyTitle}>No projects yet</Text>
            <Text style={styles.emptyText}>Create your first project</Text>
            <Button title="Create Project" onPress={handleCreateNew} style={styles.emptyButton} />
          </View>
        }
      />

      <ProjectModal visible={showModal} project={selectedProject} onClose={handleCloseModal} />
    </View>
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
    marginBottom: SPACING.xl,
  },
  emptyButton: {
    minWidth: s(150),
  },
});
