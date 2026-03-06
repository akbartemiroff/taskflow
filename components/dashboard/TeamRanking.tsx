import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Card, Avatar } from '@/components/ui';
import { User, Task, getTeamFromRole } from '@/types';
import { COLORS } from '@/utils/constants';
import { SIZES, FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { calculateCompletionRate } from '@/utils/helpers';

interface TeamRankingProps {
  users: User[];
  tasks: Task[];
  onMemberPress?: (user: User) => void;
}

interface RankedUser extends User {
  rank: number;
  completed: number;
  inProgress: number;
  inReview: number;
  overdue: number;
  completionRate: number;
}

export function TeamRanking({ users, tasks, onMemberPress }: TeamRankingProps) {
  const now = new Date();

  const rankedUsers: RankedUser[] = users
    .map(user => {
      const userTasks = tasks.filter(t => t.assigneeId === user.id);
      const completed = userTasks.filter(t => t.status === 'done').length;
      const inProgress = userTasks.filter(t => t.status === 'in_progress').length;
      const inReview = userTasks.filter(t => t.status === 'review').length;
      const overdue = userTasks.filter(t => 
        t.deadline && new Date(t.deadline) < now && t.status !== 'done'
      ).length;
      const completionRate = calculateCompletionRate(completed, userTasks.length);

      return {
        ...user,
        rank: 0,
        completed,
        inProgress,
        inReview,
        overdue,
        completionRate,
      };
    })
    .sort((a, b) => b.completed - a.completed)
    .map((user, index) => ({ ...user, rank: index + 1 }));

  const getTeamLabel = (role: User['role']) => {
    const team = getTeamFromRole(role);
    if (team === 'it') return 'IT Team';
    if (team === 'production') return 'Production';
    return 'Founder';
  };

  const renderItem = ({ item }: { item: RankedUser }) => (
    <TouchableOpacity 
      activeOpacity={0.7}
      onPress={() => onMemberPress?.(item)}
    >
      <Card style={styles.userCard} padding="sm">
        <View style={styles.userRow}>
          {/* Rank */}
          <View style={[
            styles.rankContainer,
            item.rank === 1 && styles.rankFirst,
            item.rank === 2 && styles.rankSecond,
            item.rank === 3 && styles.rankThird,
          ]}>
            <Text style={[
              styles.rankText,
              item.rank <= 3 && styles.rankTextHighlight,
            ]}>
              {item.rank}
            </Text>
          </View>

          {/* Avatar and Info */}
          <Avatar name={item.name} size="md" />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.name}</Text>
            <Text style={styles.userMeta}>
              {item.position} • {getTeamLabel(item.role)}
            </Text>
          </View>
        </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: COLORS.success }]}>{item.completed}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: COLORS.status.in_progress }]}>{item.inProgress}</Text>
          <Text style={styles.statLabel}>Progress</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: COLORS.status.review }]}>{item.inReview}</Text>
          <Text style={styles.statLabel}>Review</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: COLORS.priority.urgent }]}>{item.overdue}</Text>
          <Text style={styles.statLabel}>Overdue</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: COLORS.primary }]}>{item.completionRate}%</Text>
          <Text style={styles.statLabel}>Rate</Text>
        </View>
      </View>

        {/* Progress Bar */}
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${item.completionRate}%`, backgroundColor: COLORS.primary }
            ]} 
          />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Team Performance Ranking</Text>
      <FlatList
        data={rankedUsers}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
    paddingHorizontal: SCREEN_PADDING,
  },
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
  },
  separator: {
    height: SPACING.md,
  },
  userCard: {
    gap: SPACING.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  rankContainer: {
    width: s(28),
    height: s(28),
    borderRadius: s(14),
    backgroundColor: COLORS.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankFirst: {
    backgroundColor: '#FFD700',
  },
  rankSecond: {
    backgroundColor: '#C0C0C0',
  },
  rankThird: {
    backgroundColor: '#CD7F32',
  },
  rankText: {
    fontSize: FONTS.bodySmall,
    fontWeight: '700',
    color: COLORS.text.secondary,
  },
  rankTextHighlight: {
    color: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  userMeta: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: FONTS.label,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: FONTS.captionSmall,
    color: COLORS.text.light,
    marginTop: SPACING.xs,
  },
  progressBar: {
    height: SIZES.progressBar.height,
    backgroundColor: COLORS.background.secondary,
    borderRadius: SIZES.progressBar.borderRadius,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: SIZES.progressBar.borderRadius,
  },
});
