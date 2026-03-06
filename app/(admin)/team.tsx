import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MemberCard, MemberModal, MemberProfileModal } from '@/components/team';
import { Button, Header } from '@/components/ui';
import { useUsersStore, useTasksStore, useProjectsStore } from '@/store';
import { User, Task, getTeamFromRole } from '@/types';
import { COLORS, TEAM_LABELS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';

type FilterType = 'all' | 'it' | 'production';

export default function AdminTeamScreen() {
  const { users, getAllUsers, fetchUsers } = useUsersStore();
  const { fetchTasks } = useTasksStore();
  const { fetchProjects } = useProjectsStore();
  const [refreshing, setRefreshing] = useState(false);

  // Load data on mount
  useEffect(() => {
    fetchUsers();
    fetchTasks();
    fetchProjects();
  }, []);

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchUsers(), fetchTasks(), fetchProjects()]);
    setRefreshing(false);
  }, [fetchUsers, fetchTasks, fetchProjects]);

  const [teamFilter, setTeamFilter] = useState<FilterType>('all');
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileMember, setProfileMember] = useState<User | null>(null);

  // Use all users instead of just workers
  const allMembers = getAllUsers();
  
  const filteredMembers = allMembers.filter(member => {
    if (teamFilter === 'all') return true;
    const memberTeam = getTeamFromRole(member.role);
    return memberTeam === teamFilter;
  });

  const itCount = allMembers.filter(u => getTeamFromRole(u.role) === 'it').length;
  const productionCount = allMembers.filter(u => getTeamFromRole(u.role) === 'production').length;
  const founderCount = allMembers.filter(u => u.role === 'founder').length;

  const handleMemberPress = (member: User) => {
    setSelectedMember(member);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedMember(null);
  };

  const handleAddMember = () => {
    setSelectedMember(null);
    setShowModal(true);
  };

  const handleViewProfile = (member: User) => {
    setProfileMember(member);
    setShowProfileModal(true);
  };

  const handleCloseProfileModal = () => {
    setShowProfileModal(false);
    setProfileMember(null);
  };

  const handleTaskPress = (task: Task) => {
    // Close profile modal and potentially open task modal
    // For now, just close the profile modal
    console.log('Task pressed:', task.id);
  };

  const renderMember = ({ item }: { item: User }) => (
    <MemberCard 
      member={item} 
      onPress={() => handleMemberPress(item)} 
      onViewProfile={() => handleViewProfile(item)}
    />
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header
        title="Team"
        subtitle={`${allMembers.length} members`}
        variant="gradient"
        rightContent={<Button title="+ Add" size="sm" variant="secondary" onPress={handleAddMember} />}
      />

      <View style={styles.statsContainer}>
        <TouchableOpacity style={[styles.statCard, teamFilter === 'all' && styles.statCardActive]} onPress={() => setTeamFilter('all')}>
          <Text style={[styles.statValue, teamFilter === 'all' && styles.statValueActive]}>{allMembers.length}</Text>
          <Text style={[styles.statLabel, teamFilter === 'all' && styles.statLabelActive]}>All</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.statCard, teamFilter === 'it' && styles.statCardActive]} onPress={() => setTeamFilter('it')}>
          <Text style={[styles.statValue, teamFilter === 'it' && styles.statValueActive]}>{itCount}</Text>
          <Text style={[styles.statLabel, teamFilter === 'it' && styles.statLabelActive]}>{TEAM_LABELS.it}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.statCard, teamFilter === 'production' && styles.statCardActive]} onPress={() => setTeamFilter('production')}>
          <Text style={[styles.statValue, teamFilter === 'production' && styles.statValueActive]}>{productionCount}</Text>
          <Text style={[styles.statLabel, teamFilter === 'production' && styles.statLabelActive]}>{TEAM_LABELS.production}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredMembers}
        renderItem={renderMember}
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
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>No team members</Text>
            <Text style={styles.emptyText}>Add team members to get started</Text>
          </View>
        }
      />

      <MemberModal visible={showModal} member={selectedMember} onClose={handleCloseModal} />
      
      <MemberProfileModal 
        visible={showProfileModal} 
        member={profileMember} 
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
    backgroundColor: COLORS.background.primary,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: s(10),
    backgroundColor: COLORS.background.secondary,
  },
  statCardActive: {
    backgroundColor: `${COLORS.primary}15`,
  },
  statValue: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    color: COLORS.text.primary,
  },
  statValueActive: {
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  statLabelActive: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  listContent: {
    padding: SCREEN_PADDING,
    paddingBottom: SPACING.xxxl,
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
  },
});
