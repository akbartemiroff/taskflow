import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, ScrollView } from 'react-native';
import { Project, User, getTeamFromRole } from '@/types';
import { COLORS, TEAM_LABELS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface TaskFiltersProps {
  teamFilter: 'all' | 'it' | 'production';
  projectFilter: string;
  assigneeFilter: string;
  priorityFilter?: 'all' | 'urgent' | 'normal';
  projects: Project[];
  users: User[];
  onTeamChange: (team: 'all' | 'it' | 'production') => void;
  onProjectChange: (projectId: string) => void;
  onAssigneeChange: (userId: string) => void;
  onPriorityChange?: (priority: 'all' | 'urgent' | 'normal') => void;
  showTeamFilter?: boolean;
  showAssigneeFilter?: boolean;
  showPriorityFilter?: boolean;
}

interface DropdownOption {
  value: string;
  label: string;
  color?: string;
}

export function TaskFilters({
  teamFilter,
  projectFilter,
  assigneeFilter,
  priorityFilter = 'all',
  projects,
  users,
  onTeamChange,
  onProjectChange,
  onAssigneeChange,
  onPriorityChange,
  showTeamFilter = true,
  showAssigneeFilter = true,
  showPriorityFilter = true,
}: TaskFiltersProps) {
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);

  const teamOptions: DropdownOption[] = [
    { value: 'all', label: 'All Teams' },
    { value: 'it', label: TEAM_LABELS.it },
    { value: 'production', label: TEAM_LABELS.production },
  ];

  const projectOptions: DropdownOption[] = [
    { value: 'all', label: 'All Projects' },
    ...(projects || []).map(p => ({ value: p.id, label: p.name, color: p.color })),
  ];

  // Filter users based on selected team
  const filteredUsers = useMemo(() => {
    const usersList = users || [];
    if (teamFilter === 'all') {
      return usersList;
    }
    return usersList.filter(u => {
      const userTeam = getTeamFromRole(u.role);
      return userTeam === teamFilter;
    });
  }, [users, teamFilter]);

  const assigneeOptions: DropdownOption[] = [
    { value: 'all', label: teamFilter === 'all' ? 'All Members' : `All ${TEAM_LABELS[teamFilter === 'it' ? 'it' : 'production']}` },
    ...filteredUsers.map(u => ({ value: u.id, label: u.name })),
  ];

  const priorityOptions: DropdownOption[] = [
    { value: 'all', label: 'All Priority' },
    { value: 'urgent', label: 'Urgent Only', color: COLORS.urgent },
    { value: 'normal', label: 'Normal Only' },
  ];

  const selectedTeam = teamOptions.find(o => o.value === teamFilter);
  const selectedProject = projectOptions.find(o => o.value === projectFilter);
  const selectedAssignee = assigneeOptions.find(o => o.value === assigneeFilter);
  const selectedPriority = priorityOptions.find(o => o.value === priorityFilter);

  const handleTeamSelect = (value: string) => {
    onTeamChange(value as 'all' | 'it' | 'production');
    // Reset assignee filter when team changes
    onAssigneeChange('all');
    setShowTeamDropdown(false);
  };

  const handleProjectSelect = (value: string) => {
    onProjectChange(value);
    setShowProjectDropdown(false);
  };

  const handleAssigneeSelect = (value: string) => {
    onAssigneeChange(value);
    setShowAssigneeDropdown(false);
  };

  const handlePrioritySelect = (value: string) => {
    onPriorityChange?.(value as 'all' | 'urgent' | 'normal');
    setShowPriorityDropdown(false);
  };

  const renderDropdownButton = (
    label: string,
    color: string | undefined,
    onPress: () => void,
    isActive: boolean
  ) => (
    <TouchableOpacity 
      style={[styles.dropdownButton, isActive && styles.dropdownButtonActive]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      {color && <View style={[styles.colorDot, { backgroundColor: color }]} />}
      <Text style={[styles.dropdownButtonText, isActive && styles.dropdownButtonTextActive]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.chevron, isActive && styles.chevronActive]}>›</Text>
    </TouchableOpacity>
  );

  const renderDropdownModal = (
    visible: boolean,
    onClose: () => void,
    title: string,
    options: DropdownOption[],
    selectedValue: string,
    onSelect: (value: string) => void
  ) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalBackdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.option,
                  item.value === selectedValue && styles.optionSelected,
                ]}
                onPress={() => onSelect(item.value)}
              >
                {item.color && (
                  <View style={[styles.optionColorDot, { backgroundColor: item.color }]} />
                )}
                <Text
                  style={[
                    styles.optionText,
                    item.value === selectedValue && styles.optionTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
                {item.value === selectedValue && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {renderDropdownButton(
          selectedProject?.label || 'All Projects',
          selectedProject?.color,
          () => setShowProjectDropdown(true),
          projectFilter !== 'all'
        )}

        {showTeamFilter && renderDropdownButton(
          selectedTeam?.label || 'All Teams',
          undefined,
          () => setShowTeamDropdown(true),
          teamFilter !== 'all'
        )}

        {showAssigneeFilter && renderDropdownButton(
          selectedAssignee?.label || 'All Members',
          undefined,
          () => setShowAssigneeDropdown(true),
          assigneeFilter !== 'all'
        )}

        {showPriorityFilter && renderDropdownButton(
          selectedPriority?.label || 'All Priority',
          selectedPriority?.color,
          () => setShowPriorityDropdown(true),
          priorityFilter !== 'all'
        )}
      </ScrollView>

      {renderDropdownModal(
        showProjectDropdown,
        () => setShowProjectDropdown(false),
        'Project',
        projectOptions,
        projectFilter,
        handleProjectSelect
      )}

      {showTeamFilter && renderDropdownModal(
        showTeamDropdown,
        () => setShowTeamDropdown(false),
        'Team',
        teamOptions,
        teamFilter,
        handleTeamSelect
      )}

      {showAssigneeFilter && renderDropdownModal(
        showAssigneeDropdown,
        () => setShowAssigneeDropdown(false),
        'Member',
        assigneeOptions,
        assigneeFilter,
        handleAssigneeSelect
      )}

      {showPriorityFilter && renderDropdownModal(
        showPriorityDropdown,
        () => setShowPriorityDropdown(false),
        'Priority',
        priorityOptions,
        priorityFilter,
        handlePrioritySelect
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SCREEN_PADDING,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(20),
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minWidth: s(120),
  },
  dropdownButtonActive: {
    backgroundColor: `${COLORS.primary}10`,
  },
  colorDot: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
    marginRight: SPACING.sm,
  },
  dropdownButtonText: {
    flex: 1,
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    fontWeight: '500',
  },
  dropdownButtonTextActive: {
    color: COLORS.primary,
  },
  chevron: {
    fontSize: FONTS.h3,
    color: COLORS.text.light,
    marginLeft: SPACING.xs,
    transform: [{ rotate: '90deg' }],
  },
  chevronActive: {
    color: COLORS.primary,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  modalContent: {
    backgroundColor: COLORS.background.primary,
    borderRadius: s(16),
    paddingVertical: SPACING.lg,
    maxHeight: '50%',
  },
  modalTitle: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border.light,
    marginHorizontal: SPACING.lg,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  optionSelected: {
    backgroundColor: `${COLORS.primary}08`,
  },
  optionColorDot: {
    width: s(10),
    height: s(10),
    borderRadius: s(5),
    marginRight: SPACING.md,
  },
  optionText: {
    flex: 1,
    fontSize: FONTS.body,
    color: COLORS.text.primary,
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  checkmark: {
    fontSize: FONTS.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
