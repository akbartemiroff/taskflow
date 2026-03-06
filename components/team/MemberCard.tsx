import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui';
import { User, getTeamFromRole } from '@/types';
import { useUsersStore, useAuthStore } from '@/store';
import { COLORS, ROLE_LABELS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface MemberCardProps {
  member: User;
  onPress?: () => void;
  onViewProfile?: () => void;
}

export function MemberCard({ member, onPress, onViewProfile }: MemberCardProps) {
  const { deleteUser } = useUsersStore();
  const { user: currentUser } = useAuthStore();
  
  // Can delete if current user is founder and not deleting themselves
  const canDelete = currentUser?.role === 'founder' && currentUser.id !== member.id;
  
  // Can view profile if current user is founder
  const canViewProfile = currentUser?.role === 'founder';

  const handleDelete = () => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${member.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteUser(member.id);
            if (success) {
              Alert.alert('Success', 'User deleted successfully');
            } else {
              Alert.alert('Error', 'Failed to delete user');
            }
          },
        },
      ]
    );
  };
  const team = getTeamFromRole(member.role);
  const teamLabel = team === 'it' ? 'IT Team' : team === 'production' ? 'Production Team' : 'Founder';
  
  return (
    <TouchableOpacity 
      onPress={onPress} 
      activeOpacity={0.7}
      style={styles.card}
    >
      <Avatar
        name={member.name}
        size="md"
      />
      
      <View style={styles.info}>
        <Text style={styles.name}>{member.name}</Text>
        <Text style={styles.role}>{member.position} · {teamLabel}</Text>
      </View>

      <View style={styles.actions}>
        <View style={[
          styles.roleBadge,
          member.role === 'founder' && styles.founderBadge
        ]}>
          <Text style={[
            styles.roleBadgeText,
            member.role === 'founder' && styles.founderBadgeText
          ]}>
            {member.role === 'founder' ? 'Admin' : 'Worker'}
          </Text>
        </View>
        
        {canViewProfile && member.role !== 'founder' && (
          <TouchableOpacity 
            onPress={onViewProfile} 
            style={styles.profileButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="eye-outline" size={s(18)} color={COLORS.primary} />
          </TouchableOpacity>
        )}
        
        {canDelete && (
          <TouchableOpacity 
            onPress={handleDelete} 
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={s(18)} color={COLORS.urgent} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background.primary,
    borderRadius: s(12),
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  name: {
    fontSize: FONTS.body,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  role: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: s(2),
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  roleBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: s(4),
    borderRadius: s(6),
    backgroundColor: COLORS.background.tertiary,
  },
  founderBadge: {
    backgroundColor: `${COLORS.primary}15`,
  },
  roleBadgeText: {
    fontSize: FONTS.caption,
    fontWeight: '500',
    color: COLORS.text.secondary,
  },
  founderBadgeText: {
    color: COLORS.primary,
  },
  deleteButton: {
    padding: SPACING.xs,
    borderRadius: s(6),
    backgroundColor: `${COLORS.urgent}10`,
  },
  profileButton: {
    padding: SPACING.xs,
    borderRadius: s(6),
    backgroundColor: `${COLORS.primary}10`,
  },
});
