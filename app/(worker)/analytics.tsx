import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { RankWidget, MetricCard, StatsCard } from '@/components/dashboard';
import { Card, Header } from '@/components/ui';
import { useTasksStore, useUsersStore, useAuthStore } from '@/store';
import { COLORS, STATUS_LABELS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING, SIZES } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { calculateCompletionRate } from '@/utils/helpers';

export default function WorkerAnalyticsScreen() {
  const { user } = useAuthStore();
  const { tasks, fetchTasks } = useTasksStore();
  const { getWorkers, fetchUsers } = useUsersStore();
  const [refreshing, setRefreshing] = useState(false);

  // Load data on mount
  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchTasks(), fetchUsers()]);
    setRefreshing(false);
  }, [fetchTasks, fetchUsers]);

  const workers = getWorkers();

  if (!user) return null;

  const myTasks = tasks.filter(t => t.assigneeId === user.id);
  const now = new Date();
  
  const stats = {
    totalAssigned: myTasks.length,
    completed: myTasks.filter(t => t.status === 'done').length,
    inProgress: myTasks.filter(t => t.status === 'in_progress').length,
    backlog: myTasks.filter(t => t.status === 'backlog').length,
    todo: myTasks.filter(t => t.status === 'todo').length,
    in_progress: myTasks.filter(t => t.status === 'in_progress').length,
    review: myTasks.filter(t => t.status === 'review').length,
    done: myTasks.filter(t => t.status === 'done').length,
    urgent: myTasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
    overdue: myTasks.filter(t => t.deadline && new Date(t.deadline) < now && t.status !== 'done').length,
  };

  const completionRate = calculateCompletionRate(stats.completed, myTasks.length);

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + 1);
  startOfWeek.setHours(0, 0, 0, 0);
  
  const completedThisWeek = myTasks.filter(t => 
    t.status === 'done' && t.completedAt && new Date(t.completedAt) >= startOfWeek
  ).length;

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const completedThisMonth = myTasks.filter(t => 
    t.status === 'done' && t.completedAt && new Date(t.completedAt) >= startOfMonth
  ).length;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header 
        title="Analytics" 
        subtitle="Your personal statistics"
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
        <View style={styles.section}>
          <RankWidget user={user} allUsers={workers} tasks={tasks} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Metrics</Text>
          <View style={styles.metricsGrid}>
            <MetricCard title="Total Assigned" value={stats.totalAssigned} icon="📋" color={COLORS.status.todo} />
            <MetricCard title="Completed" value={stats.completed} icon="✅" color={COLORS.success} />
          </View>
          <View style={styles.metricsGrid}>
            <MetricCard title="In Progress" value={stats.inProgress} icon="⚡" color={COLORS.status.in_progress} />
            <MetricCard title="Completion Rate" value={`${completionRate}%`} icon="📊" color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.statsRow}>
            <StatsCard title="This Week" value={completedThisWeek} icon="📅" color={COLORS.success} subtitle="since Monday" />
            <StatsCard title="This Month" value={completedThisMonth} icon="📆" color={COLORS.primary} subtitle="since 1st" />
            <StatsCard title="Overdue" value={stats.overdue} icon="⚠️" color={COLORS.urgent} subtitle="attention" />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Task Breakdown</Text>
          <Card>
            {Object.entries(STATUS_LABELS).map(([status, label]) => {
              const count = stats[status as keyof typeof stats] || 0;
              const percentage = myTasks.length > 0 ? Math.round((Number(count) / myTasks.length) * 100) : 0;
              const color = COLORS.status[status as keyof typeof COLORS.status];
              
              return (
                <View key={status} style={styles.breakdownRow}>
                  <View style={[styles.statusDot, { backgroundColor: color }]} />
                  <Text style={styles.breakdownLabel}>{label}</Text>
                  <Text style={styles.breakdownValue}>{count}</Text>
                  <View style={styles.breakdownBarContainer}>
                    <View style={[styles.breakdownBar, { width: `${percentage}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={styles.breakdownPercentage}>{percentage}%</Text>
                </View>
              );
            })}
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority & Alerts</Text>
          <Card style={styles.alertCard}>
            <View style={styles.alertContent}>
              <Text style={styles.alertIcon}>🔥</Text>
              <View style={styles.alertText}>
                <Text style={styles.alertTitle}>Urgent Tasks</Text>
                <Text style={styles.alertSubtitle}>High priority items</Text>
              </View>
              <View style={styles.alertBadge}>
                <Text style={styles.alertValue}>{stats.urgent}</Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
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
  section: {
    paddingHorizontal: SCREEN_PADDING,
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  statusDot: {
    width: s(10),
    height: s(10),
    borderRadius: s(5),
    marginRight: SPACING.md,
  },
  breakdownLabel: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.primary,
    width: s(80),
  },
  breakdownValue: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.primary,
    width: s(30),
    textAlign: 'center',
  },
  breakdownBarContainer: {
    flex: 1,
    height: SIZES.progressBar.height,
    backgroundColor: COLORS.background.secondary,
    borderRadius: SIZES.progressBar.borderRadius,
    marginHorizontal: SPACING.md,
    overflow: 'hidden',
  },
  breakdownBar: {
    height: '100%',
    borderRadius: SIZES.progressBar.borderRadius,
  },
  breakdownPercentage: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    width: s(35),
    textAlign: 'right',
  },
  alertCard: {
    borderLeftWidth: s(4),
    borderLeftColor: COLORS.urgent,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  alertIcon: {
    fontSize: s(28),
  },
  alertText: {
    flex: 1,
  },
  alertTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  alertSubtitle: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  alertBadge: {
    backgroundColor: `${COLORS.urgent}15`,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: s(8),
  },
  alertValue: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    color: COLORS.urgent,
  },
  bottomPadding: {
    height: SPACING.xxxl,
  },
});
