import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StatsCard, MetricCard, TeamRanking, ProjectsOverview } from '@/components/dashboard';
import { TaskFilters } from '@/components/tasks';
import { MemberProfileModal } from '@/components/team';
import { Header } from '@/components/ui';
import { useTasksStore, useProjectsStore, useUsersStore } from '@/store';
import { User, Task, getTeamFromRole } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';

export default function AdminDashboardScreen() {
  const { tasks, fetchTasks } = useTasksStore();
  const { projects, getActiveProjects, fetchProjects } = useProjectsStore();
  const { users, getWorkers, fetchUsers } = useUsersStore();

  const [teamFilter, setTeamFilter] = useState<'all' | 'it' | 'production'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<User | null>(null);

  const handleMemberPress = (member: User) => {
    setSelectedMember(member);
    setShowProfileModal(true);
  };

  const handleCloseProfileModal = () => {
    setShowProfileModal(false);
    setSelectedMember(null);
  };

  const handleTaskPress = (task: Task) => {
    console.log('Task pressed:', task.id);
  };

  // Load data on mount
  useEffect(() => {
    fetchTasks();
    fetchProjects();
    fetchUsers();
  }, []);

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchTasks(), fetchProjects(), fetchUsers()]);
    setRefreshing(false);
  }, [fetchTasks, fetchProjects, fetchUsers]);

  const workers = getWorkers();
  const activeProjects = getActiveProjects();

  const filteredTasks = tasks.filter(task => {
    if (teamFilter === 'all') return true;
    const assignee = users.find(u => u.id === task.assigneeId);
    if (!assignee) return false;
    const assigneeTeam = getTeamFromRole(assignee.role);
    return assigneeTeam === teamFilter;
  });

  const now = new Date();
  const stats = {
    total: filteredTasks.length,
    inProgress: filteredTasks.filter(t => t.status === 'in_progress').length,
    inReview: filteredTasks.filter(t => t.status === 'review').length,
    completed: filteredTasks.filter(t => t.status === 'done').length,
    urgent: filteredTasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
    overdue: filteredTasks.filter(t => 
      t.deadline && new Date(t.deadline) < now && t.status !== 'done'
    ).length,
  };

  const completionRate = stats.total > 0 
    ? Math.round((stats.completed / stats.total) * 100) 
    : 0;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header 
        title="Dashboard" 
        subtitle="Overview & Analytics" 
        variant="gradient"
      />

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        <TaskFilters
          teamFilter={teamFilter}
          projectFilter="all"
          assigneeFilter="all"
          projects={activeProjects || []}
          users={workers || []}
          onTeamChange={setTeamFilter}
          onProjectChange={() => {}}
          onAssigneeChange={() => {}}
          showTeamFilter={true}
          showAssigneeFilter={false}
        />

        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatsCard title="Total Tasks" value={stats.total} icon="📋" color={COLORS.primary} />
            <StatsCard title="In Progress" value={stats.inProgress} icon="⚡" color={COLORS.status.in_progress} />
          </View>
          <View style={styles.statsRow}>
            <StatsCard title="In Review" value={stats.inReview} icon="👀" color={COLORS.status.review} />
            <StatsCard title="Completed" value={stats.completed} icon="✅" color={COLORS.success} />
          </View>
          <View style={styles.statsRow}>
            <StatsCard title="Urgent" value={stats.urgent} icon="🔥" color={COLORS.urgent} />
            <StatsCard title="Overdue" value={stats.overdue} icon="⏰" color={COLORS.overdue} />
          </View>
        </View>

        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.metricsScrollContent}
          >
            <MetricCard 
              title="Tasks Completed" 
              value={stats.completed} 
              icon="✓"
              subtitle="this month"
              gradient={['#22C55E', '#16A34A']}
              style={styles.metricCardWide}
            />
            <MetricCard 
              title="Avg Completion Rate" 
              value={`${completionRate}%`} 
              icon="◎"
              subtitle={`across ${workers.length} members`}
              gradient={['#6366F1', '#4F46E5']}
              style={styles.metricCardWide}
            />
            <MetricCard 
              title="Overdue Tasks" 
              value={stats.overdue} 
              icon="△"
              subtitle="need attention"
              gradient={['#F43F5E', '#E11D48']}
              style={styles.metricCardWide}
            />
          </ScrollView>
        </View>

        <TeamRanking users={workers} tasks={filteredTasks} onMemberPress={handleMemberPress} />
        <ProjectsOverview projects={activeProjects} tasks={filteredTasks} />

        <View style={styles.bottomPadding} />
      </ScrollView>

      <MemberProfileModal 
        visible={showProfileModal} 
        member={selectedMember} 
        onClose={handleCloseProfileModal}
        onTaskPress={handleTaskPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxxl,
  },
  statsGrid: {
    paddingHorizontal: SCREEN_PADDING,
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  metricsSection: {
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
    paddingHorizontal: SCREEN_PADDING,
  },
  metricsScrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    gap: SPACING.md,
  },
  metricCardWide: {
    width: Dimensions.get('window').width * 0.55,
    minHeight: 150,
  },
  bottomPadding: {
    height: SPACING.xxxl,
  },
});
