import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { User, Task, getTeamFromRole } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { getRankLabel } from '@/utils/helpers';

interface RankWidgetProps {
  user: User;
  allUsers: User[];
  tasks: Task[];
}

export function RankWidget({ user, allUsers, tasks }: RankWidgetProps) {
  const userTeam = getTeamFromRole(user.role);
  
  const rankings = allUsers
    .filter(u => {
      const uTeam = getTeamFromRole(u.role);
      return uTeam === userTeam && u.role !== 'founder';
    })
    .map(u => {
      const userTasks = tasks.filter(t => t.assigneeId === u.id && !t.archive);
      const completed = userTasks.filter(t => t.status === 'done').length;
      return { userId: u.id, completed };
    })
    .sort((a, b) => b.completed - a.completed);

  const userRankIndex = rankings.findIndex(r => r.userId === user.id);
  const rank = userRankIndex + 1;
  const totalMembers = rankings.length;
  const userCompleted = rankings[userRankIndex]?.completed || 0;
  const rankLabel = getRankLabel(rank);

  return (
    <View style={styles.container}>
      <View style={styles.rankSection}>
        <Text style={styles.rankNumber}>#{rank}</Text>
        <Text style={styles.rankLabel}>{rankLabel}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{userCompleted}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{totalMembers}</Text>
          <Text style={styles.statLabel}>Members</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankSection: {
    alignItems: 'center',
    marginRight: SPACING.lg,
  },
  rankNumber: {
    fontSize: FONTS.h1,
    fontWeight: '700',
    color: COLORS.primary,
  },
  rankLabel: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
  },
  statsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  statLabel: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
    marginTop: s(2),
  },
  divider: {
    width: 1,
    height: s(24),
    backgroundColor: COLORS.border.light,
  },
});
