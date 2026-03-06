import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Card, Button, Badge, Header } from '@/components/ui';
import { useProjectsStore, useTasksStore } from '@/store';
import { Project, Task } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { formatDateFull } from '@/utils/helpers';

type TabType = 'projects' | 'tasks';

export default function AdminArchiveScreen() {
  const { projects, unarchiveProject, deleteProject, fetchProjects } = useProjectsStore();
  const { tasks, fetchTasks } = useTasksStore();

  const [activeTab, setActiveTab] = useState<TabType>('projects');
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

  const archivedProjects = projects.filter(p => !p.isActive);
  const archivedTasks = tasks.filter(t => t.archive || t.status === 'done');

  const handleUnarchiveProject = (project: Project) => {
    unarchiveProject(project.id);
  };

  const handleDeleteProject = (project: Project) => {
    deleteProject(project.id);
  };

  const renderProject = ({ item }: { item: Project }) => (
    <Card style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <View style={[styles.colorDot, { backgroundColor: item.color }]} />
        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle}>{item.name}</Text>
          {item.description && <Text style={styles.itemDescription} numberOfLines={1}>{item.description}</Text>}
        </View>
        <Badge label="Archived" variant="default" size="sm" />
      </View>
      <View style={styles.itemActions}>
        <Button title="Restore" variant="primary" size="sm" onPress={() => handleUnarchiveProject(item)} style={styles.actionButton} />
        <Button title="Delete" variant="danger" size="sm" onPress={() => handleDeleteProject(item)} style={styles.actionButton} />
      </View>
    </Card>
  );

  const renderTask = ({ item }: { item: Task }) => {
    const project = projects.find(p => p.id === item.projectId);
    return (
      <Card style={styles.itemCard}>
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <View style={styles.taskMeta}>
              {project && (
                <View style={styles.projectTag}>
                  <View style={[styles.colorDotSmall, { backgroundColor: project.color }]} />
                  <Text style={styles.projectName}>{project.name}</Text>
                </View>
              )}
              {item.completedAt && <Text style={styles.completedDate}>Completed {formatDateFull(item.completedAt)}</Text>}
            </View>
          </View>
          <Badge label="Done" variant="success" size="sm" />
        </View>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📦</Text>
      <Text style={styles.emptyTitle}>No archived {activeTab}</Text>
      <Text style={styles.emptyText}>{activeTab === 'projects' ? 'Archived projects will appear here' : 'Completed tasks will appear here'}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header 
        title="Archive" 
        subtitle={`${archivedProjects.length} projects • ${archivedTasks.length} completed`}
        variant="gradient"
      />

      <View style={styles.tabsContainer}>
        <TouchableOpacity style={[styles.tab, activeTab === 'projects' && styles.tabActive]} onPress={() => setActiveTab('projects')}>
          <Text style={styles.tabIcon}>📁</Text>
          <Text style={[styles.tabValue, activeTab === 'projects' && styles.tabValueActive]}>{archivedProjects.length}</Text>
          <Text style={[styles.tabLabel, activeTab === 'projects' && styles.tabLabelActive]}>Projects</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'tasks' && styles.tabActive]} onPress={() => setActiveTab('tasks')}>
          <Text style={styles.tabIcon}>✅</Text>
          <Text style={[styles.tabValue, activeTab === 'tasks' && styles.tabValueActive]}>{archivedTasks.length}</Text>
          <Text style={[styles.tabLabel, activeTab === 'tasks' && styles.tabLabelActive]}>Completed</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={activeTab === 'projects' ? archivedProjects : archivedTasks}
        renderItem={activeTab === 'projects' ? renderProject : renderTask}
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
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
    backgroundColor: COLORS.background.primary,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: s(10),
    backgroundColor: COLORS.background.secondary,
  },
  tabActive: {
    backgroundColor: `${COLORS.primary}15`,
  },
  tabIcon: {
    fontSize: s(20),
    marginBottom: SPACING.xs,
  },
  tabValue: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    color: COLORS.text.primary,
  },
  tabValueActive: {
    color: COLORS.primary,
  },
  tabLabel: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  listContent: {
    padding: SCREEN_PADDING,
    paddingBottom: SPACING.xxxl,
  },
  itemCard: {
    marginBottom: SPACING.md,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  colorDot: {
    width: s(12),
    height: s(12),
    borderRadius: s(6),
    marginTop: s(4),
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  itemDescription: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.sm,
    flexWrap: 'wrap',
  },
  projectTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  colorDotSmall: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
  },
  projectName: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
  },
  completedDate: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
  },
  itemActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  actionButton: {
    flex: 1,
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
