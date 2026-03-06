import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotificationsStore } from '@/store';
import { Notification, NotificationType } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface NotificationsDropdownProps {
  visible: boolean;
  onClose: () => void;
}

const getNotificationIcon = (type: NotificationType): { name: keyof typeof Ionicons.glyphMap; color: string } => {
  switch (type) {
    case 'task_assigned':
      return { name: 'document-text', color: COLORS.primary };
    case 'task_review':
      return { name: 'eye', color: COLORS.review };
    case 'task_completed':
      return { name: 'checkmark-circle', color: COLORS.success };
    case 'deadline_reminder':
      return { name: 'alarm', color: COLORS.warning };
    case 'task_overdue':
      return { name: 'warning', color: COLORS.urgent };
    default:
      return { name: 'notifications', color: COLORS.primary };
  }
};

const formatTimeAgo = (date: Date | string): string => {
  const now = new Date();
  const notificationDate = new Date(date);
  const diffMs = now.getTime() - notificationDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'less than a minute ago';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return notificationDate.toLocaleDateString();
};

export function NotificationsDropdown({ visible, onClose }: NotificationsDropdownProps) {
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteAllNotifications,
    getUnreadCount,
  } = useNotificationsStore();

  const totalCount = notifications.length;
  const activeCount = notifications.filter(n => !n.isRead).length;
  const doneCount = notifications.filter(n => n.isRead).length;

  const handleMarkAsRead = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  const handleDeleteAll = () => {
    deleteAllNotifications();
  };

  const renderNotificationItem = ({ item }: { item: Notification }) => {
    const icon = getNotificationIcon(item.type);
    
    return (
      <TouchableOpacity
        style={[styles.notificationItem, !item.isRead && styles.notificationUnread]}
        onPress={() => handleMarkAsRead(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${icon.color}15` }]}>
          <Ionicons name={icon.name} size={s(20)} color={icon.color} />
        </View>
        
        <View style={styles.notificationContent}>
          <View style={styles.titleRow}>
            <Text style={styles.notificationTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notificationBody} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={styles.notificationTime}>
            {formatTimeAgo(item.createdAt)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.checkButton}
          onPress={() => handleMarkAsRead(item)}
        >
          <Ionicons
            name={item.isRead ? 'checkmark' : 'checkmark'}
            size={s(18)}
            color={item.isRead ? COLORS.text.light : COLORS.text.secondary}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="notifications-off-outline" size={s(48)} color={COLORS.text.light} />
      <Text style={styles.emptyText}>No notifications</Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.dropdown} onPress={e => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={handleMarkAllAsRead}
              >
                <Ionicons name="checkmark-done" size={s(18)} color={COLORS.text.secondary} />
                <Text style={styles.headerButtonText}>Read all</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDeleteAll}
              >
                <Ionicons name="trash-outline" size={s(18)} color={COLORS.urgent} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Notifications List */}
          <FlatList
            data={notifications}
            keyExtractor={item => item.id}
            renderItem={renderNotificationItem}
            ListEmptyComponent={renderEmptyState}
            contentContainerStyle={notifications.length === 0 ? styles.emptyContainer : undefined}
            showsVerticalScrollIndicator={false}
            style={styles.list}
          />

          {/* Footer Stats */}
          <View style={styles.footer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalCount}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: COLORS.primary }]}>{activeCount}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: COLORS.success }]}>{doneCount}</Text>
              <Text style={styles.statLabel}>Done</Text>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// Bell icon with badge for header
interface NotificationBellProps {
  onPress: () => void;
}

export function NotificationBell({ onPress }: NotificationBellProps) {
  const { getUnreadCount } = useNotificationsStore();
  const unreadCount = getUnreadCount();

  return (
    <TouchableOpacity style={styles.bellContainer} onPress={onPress}>
      <Ionicons name="notifications-outline" size={s(24)} color={COLORS.text.inverse} />
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: s(100),
    paddingRight: SPACING.md,
  },
  dropdown: {
    width: s(340),
    maxHeight: '70%',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(16),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  headerTitle: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  headerButtonText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
  },
  deleteButton: {
    padding: SPACING.xs,
  },
  list: {
    maxHeight: s(350),
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  notificationUnread: {
    backgroundColor: `${COLORS.primary}05`,
  },
  iconContainer: {
    width: s(40),
    height: s(40),
    borderRadius: s(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  notificationContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  notificationTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
    flex: 1,
  },
  unreadDot: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
    backgroundColor: COLORS.primary,
  },
  notificationBody: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
    lineHeight: s(18),
  },
  notificationTime: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
    marginTop: SPACING.xs,
  },
  checkButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: s(200),
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONTS.body,
    color: COLORS.text.light,
    marginTop: SPACING.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
    backgroundColor: COLORS.background.secondary,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    color: COLORS.text.primary,
  },
  statLabel: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  // Bell styles
  bellContainer: {
    position: 'relative',
    padding: SPACING.xs,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.urgent,
    borderRadius: s(10),
    minWidth: s(18),
    height: s(18),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: s(4),
  },
  badgeText: {
    fontSize: s(10),
    fontWeight: '700',
    color: COLORS.text.inverse,
  },
});
