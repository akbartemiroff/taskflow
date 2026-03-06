import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Notification, NotificationType, Task, UserRole } from '@/types';

interface NotificationsState {
  notifications: Notification[];
  readNotificationIds: string[]; // Track read notifications locally
  isLoading: boolean;
  error: string | null;
  
  // Actions
  generateNotificationsFromTasks: (tasks: Task[], userId: string, userRole: UserRole, projects: { id: string; name: string }[]) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (notificationId: string) => void;
  deleteAllNotifications: () => void;
  
  // Getters
  getUnreadCount: () => number;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: [],
      readNotificationIds: [],
      isLoading: false,
      error: null,

      generateNotificationsFromTasks: (tasks: Task[], userId: string, userRole: UserRole, projects: { id: string; name: string }[]) => {
        const notifications: Notification[] = [];
        const now = new Date();
        const { readNotificationIds } = get();
        const isAdmin = userRole === 'founder';

        // Get project name helper
        const getProjectName = (projectId: string | null) => {
          if (!projectId) return 'General Task';
          const project = projects.find(p => p.id === projectId);
          return project?.name || 'Unknown Project';
        };

        tasks.forEach(task => {
          // Skip archived and done tasks
          if (task.archive || task.status === 'done') return;

          if (isAdmin) {
            // === ADMIN NOTIFICATIONS ===
            
            // 1. Task Ready for Review - tasks submitted for review
            if (task.status === 'review') {
              const notificationId = `review-${task.id}`;
              notifications.push({
                id: notificationId,
                userId,
                type: 'task_review',
                title: 'Task Ready for Review!',
                body: `"${task.title}" submitted for review`,
                data: { taskId: task.id },
                isRead: readNotificationIds.includes(notificationId),
                createdAt: task.updatedAt || task.createdAt,
              });
            }

            // 2. New Task Added - recently created tasks (within last 7 days)
            const taskCreatedAt = new Date(task.createdAt);
            const daysSinceCreated = (now.getTime() - taskCreatedAt.getTime()) / (1000 * 60 * 60 * 24);
            if (daysSinceCreated <= 7 && task.status !== 'review') {
              const notificationId = `new-task-${task.id}`;
              notifications.push({
                id: notificationId,
                userId,
                type: 'task_assigned',
                title: 'New Task Assigned!',
                body: `"${task.title}" from ${getProjectName(task.projectId)}`,
                data: { taskId: task.id },
                isRead: readNotificationIds.includes(notificationId),
                createdAt: task.createdAt,
              });
            }

          } else {
            // === WORKER NOTIFICATIONS ===
            
            // Only show notifications for tasks assigned to this worker
            if (task.assigneeId !== userId) return;

            // 1. New Task Assigned
            if (['backlog', 'todo', 'in_progress'].includes(task.status)) {
              const notificationId = `assigned-${task.id}`;
              notifications.push({
                id: notificationId,
                userId,
                type: 'task_assigned',
                title: 'New Task Assigned!',
                body: `"${task.title}" from ${getProjectName(task.projectId)}`,
                data: { taskId: task.id },
                isRead: readNotificationIds.includes(notificationId),
                createdAt: task.createdAt,
              });
            }

            // 2. Overdue tasks
            if (task.deadline) {
              const deadline = new Date(task.deadline);
              if (deadline < now) {
                const notificationId = `overdue-${task.id}`;
                notifications.push({
                  id: notificationId,
                  userId,
                  type: 'task_overdue',
                  title: 'Task Overdue!',
                  body: `"${task.title}" deadline has passed`,
                  data: { taskId: task.id },
                  isRead: readNotificationIds.includes(notificationId),
                  createdAt: task.deadline,
                });
              }
            }

            // 3. Deadline reminder (within 24 hours)
            if (task.deadline) {
              const deadline = new Date(task.deadline);
              const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
              if (hoursUntilDeadline > 0 && hoursUntilDeadline <= 24) {
                const notificationId = `deadline-${task.id}`;
                notifications.push({
                  id: notificationId,
                  userId,
                  type: 'deadline_reminder',
                  title: 'Deadline Approaching!',
                  body: `"${task.title}" is due soon`,
                  data: { taskId: task.id },
                  isRead: readNotificationIds.includes(notificationId),
                  createdAt: now.toISOString(),
                });
              }
            }
          }
        });

        // Sort by date (newest first)
        notifications.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        set({ notifications, isLoading: false });
      },

      markAsRead: (notificationId: string) => {
        set(state => ({
          readNotificationIds: [...new Set([...state.readNotificationIds, notificationId])],
          notifications: state.notifications.map(n =>
            n.id === notificationId ? { ...n, isRead: true } : n
          ),
        }));
      },

      markAllAsRead: () => {
        set(state => ({
          readNotificationIds: [...new Set([
            ...state.readNotificationIds,
            ...state.notifications.map(n => n.id)
          ])],
          notifications: state.notifications.map(n => ({ ...n, isRead: true })),
        }));
      },

      deleteNotification: (notificationId: string) => {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== notificationId),
        }));
      },

      deleteAllNotifications: () => {
        set({ notifications: [] });
      },

      getUnreadCount: () => {
        return get().notifications.filter(n => !n.isRead).length;
      },
    }),
    {
      name: 'notifications-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ readNotificationIds: state.readNotificationIds }),
    }
  )
);
