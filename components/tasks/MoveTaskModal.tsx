import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Task, TaskStatus } from '@/types';
import { COLORS, STATUS_LABELS, STATUS_ORDER } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface MoveTaskModalProps {
  visible: boolean;
  task: Task | null;
  onClose: () => void;
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void;
  allowedStatuses?: TaskStatus[];
}

export function MoveTaskModal({
  visible,
  task,
  onClose,
  onMoveTask,
  allowedStatuses = STATUS_ORDER,
}: MoveTaskModalProps) {
  if (!task) return null;

  const handleStatusSelect = (status: TaskStatus) => {
    if (status !== task.status) {
      onMoveTask(task.id, status);
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Move Task</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.taskTitle} numberOfLines={2}>
            {task.title}
          </Text>

          <Text style={styles.subtitle}>Select new status:</Text>

          <View style={styles.statusList}>
            {allowedStatuses.map((status) => {
              const isSelected = status === task.status;
              const statusColor = COLORS.status[status];

              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    isSelected && styles.statusOptionSelected,
                    { borderLeftColor: statusColor },
                  ]}
                  onPress={() => handleStatusSelect(status)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                  <Text
                    style={[
                      styles.statusLabel,
                      isSelected && styles.statusLabelSelected,
                    ]}
                  >
                    {STATUS_LABELS[status]}
                  </Text>
                  {isSelected && (
                    <Text style={styles.currentBadge}>Current</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.background.primary,
    borderTopLeftRadius: s(20),
    borderTopRightRadius: s(20),
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  closeButton: {
    fontSize: FONTS.h3,
    color: COLORS.text.secondary,
    padding: SPACING.xs,
  },
  taskTitle: {
    fontSize: FONTS.body,
    fontWeight: '500',
    color: COLORS.text.primary,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: s(8),
  },
  subtitle: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    marginBottom: SPACING.md,
  },
  statusList: {
    gap: SPACING.sm,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.background.primary,
    borderRadius: s(10),
    borderLeftWidth: s(4),
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  statusOptionSelected: {
    backgroundColor: COLORS.background.secondary,
    borderColor: COLORS.primary,
  },
  statusDot: {
    width: s(12),
    height: s(12),
    borderRadius: s(6),
    marginRight: SPACING.md,
  },
  statusLabel: {
    flex: 1,
    fontSize: FONTS.body,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
  statusLabelSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  currentBadge: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    backgroundColor: COLORS.background.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: s(4),
  },
});

