import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Modal, Avatar, Badge } from '@/components/ui';
import { User, Task, ScheduleEvent, getTeamFromRole } from '@/types';
import { useTasksStore, useProjectsStore, useScheduleStore } from '@/store';
import { COLORS, STATUS_LABELS, STATUS_COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { formatDate, getDeadlineColor } from '@/utils/helpers';

interface MemberProfileModalProps {
  visible: boolean;
  member: User | null;
  onClose: () => void;
  onTaskPress?: (task: Task) => void;
}

interface MemberStats {
  total: number;
  completed: number;
  inProgress: number;
  inReview: number;
  backlog: number;
  todo: number;
  overdue: number;
  completionRate: number;
}

export function MemberProfileModal({ visible, member, onClose, onTaskPress }: MemberProfileModalProps) {
  const { tasks } = useTasksStore();
  const { projects } = useProjectsStore();
  const { events, fetchEventsByDateRange, getEventsByDate } = useScheduleStore();
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Fetch member's schedule when modal opens
  useEffect(() => {
    if (visible && member) {
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      fetchEventsByDateRange(
        member.id,
        weekStart.toISOString().split('T')[0],
        weekEnd.toISOString().split('T')[0]
      );
    }
  }, [visible, member]);

  // Get member's tasks
  const memberTasks = useMemo(() => {
    if (!member) return [];
    return tasks.filter(t => t.assigneeId === member.id && !t.archive);
  }, [tasks, member]);

  // Calculate member statistics
  const stats: MemberStats = useMemo(() => {
    const now = new Date();
    const completed = memberTasks.filter(t => t.status === 'done').length;
    const total = memberTasks.length;

    return {
      total,
      completed,
      inProgress: memberTasks.filter(t => t.status === 'in_progress').length,
      inReview: memberTasks.filter(t => t.status === 'review').length,
      backlog: memberTasks.filter(t => t.status === 'backlog').length,
      todo: memberTasks.filter(t => t.status === 'todo').length,
      overdue: memberTasks.filter(t => 
        t.deadline && 
        new Date(t.deadline) < now && 
        t.status !== 'done'
      ).length,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, [memberTasks]);

  // Group tasks by status for display
  const tasksByStatus = useMemo(() => {
    const grouped: Record<string, Task[]> = {
      in_progress: [],
      review: [],
      todo: [],
      backlog: [],
      done: [],
    };

    memberTasks.forEach(task => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });

    return grouped;
  }, [memberTasks]);

  // Get project name by ID
  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Unknown Project';
  };

  // Get project color by ID
  const getProjectColor = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.color || COLORS.primary;
  };

  // Get member's schedule for selected date
  const memberSchedule = member ? getEventsByDate(member.id, selectedDate) : [];
  
  // Get week dates for navigation
  const getWeekDates = () => {
    const today = new Date(selectedDate);
    const dayOfWeek = today.getDay();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - dayOfWeek);
    
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      return date.toISOString().split('T')[0];
    });
  };
  
  const weekDates = getWeekDates();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const formatHour = (time: string) => {
    const hour = parseInt(time.split(':')[0], 10);
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  if (!member) return null;

  const team = getTeamFromRole(member.role);
  const teamLabel = team === 'it' ? 'IT Team' : team === 'production' ? 'Production Team' : 'Founder';

  const renderTaskItem = (task: Task) => {
    const deadlineColor = task.deadline ? getDeadlineColor(task.deadline) : null;
    const isOverdue = deadlineColor === 'overdue';

    return (
      <TouchableOpacity
        key={task.id}
        style={styles.taskItem}
        onPress={() => onTaskPress?.(task)}
        activeOpacity={0.7}
      >
        <View style={[styles.projectIndicator, { backgroundColor: getProjectColor(task.projectId) }]} />
        <View style={styles.taskContent}>
          <Text style={styles.taskTitle} numberOfLines={1}>{task.title}</Text>
          <View style={styles.taskMeta}>
            <Text style={styles.taskProject}>{getProjectName(task.projectId)}</Text>
            {task.deadline && (
              <View style={styles.deadlineContainer}>
                <Ionicons 
                  name="calendar-outline" 
                  size={s(12)} 
                  color={isOverdue ? COLORS.urgent : COLORS.text.secondary} 
                />
                <Text style={[
                  styles.taskDeadline,
                  isOverdue && styles.taskDeadlineOverdue
                ]}>
                  {formatDate(task.deadline)}
                </Text>
              </View>
            )}
          </View>
        </View>
        {task.priority === 'urgent' && (
          <View style={styles.urgentBadge}>
            <Ionicons name="alert-circle" size={s(16)} color={COLORS.urgent} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderTaskSection = (status: string, tasks: Task[]) => {
    if (tasks.length === 0) return null;

    const statusLabel = STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status;
    const statusColor = STATUS_COLORS[status as keyof typeof STATUS_COLORS] || COLORS.text.secondary;

    return (
      <View style={styles.taskSection} key={status}>
        <View style={styles.sectionHeader}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={styles.sectionTitle}>{statusLabel}</Text>
          <Text style={styles.sectionCount}>{tasks.length}</Text>
        </View>
        {tasks.map(renderTaskItem)}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Member Profile"
      size="lg"
    >
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Avatar name={member.name} size="lg" />
          <View style={styles.profileInfo}>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.memberPosition}>{member.position}</Text>
            <View style={styles.teamBadge}>
              <Text style={styles.teamBadgeText}>{teamLabel}</Text>
            </View>
          </View>
        </View>

        {/* Contact Info */}
        <View style={styles.contactInfo}>
          <View style={styles.contactItem}>
            <Ionicons name="mail-outline" size={s(16)} color={COLORS.text.secondary} />
            <Text style={styles.contactText}>{member.email}</Text>
          </View>
          {member.telegramChatId && (
            <View style={styles.contactItem}>
              <Ionicons name="paper-plane-outline" size={s(16)} color={COLORS.text.secondary} />
              <Text style={styles.contactText}>Telegram Connected</Text>
            </View>
          )}
        </View>

        {/* Schedule Section */}
        <View style={styles.scheduleContainer}>
          <Text style={styles.scheduleTitle}>Schedule</Text>
          
          {/* Week Day Selector */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.weekSelector}
          >
            {weekDates.map((date, index) => {
              const isSelected = date === selectedDate;
              const isToday = date === new Date().toISOString().split('T')[0];
              const dayEvents = getEventsByDate(member.id, date);
              const hasEvents = dayEvents.length > 0;
              
              return (
                <TouchableOpacity
                  key={date}
                  style={[
                    styles.dayButton,
                    isSelected && styles.dayButtonSelected,
                  ]}
                  onPress={() => setSelectedDate(date)}
                >
                  <Text style={[
                    styles.dayName,
                    isSelected && styles.dayNameSelected,
                  ]}>
                    {dayNames[index]}
                  </Text>
                  <Text style={[
                    styles.dayNumber,
                    isSelected && styles.dayNumberSelected,
                    isToday && !isSelected && styles.dayNumberToday,
                  ]}>
                    {new Date(date).getDate()}
                  </Text>
                  {hasEvents && <View style={[
                    styles.eventDot,
                    isSelected && styles.eventDotSelected,
                  ]} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          
          {/* Schedule Events */}
          <View style={styles.scheduleEvents}>
            {memberSchedule.length === 0 ? (
              <View style={styles.emptySchedule}>
                <Ionicons name="calendar-outline" size={s(24)} color={COLORS.text.tertiary} />
                <Text style={styles.emptyScheduleText}>No plans for this day</Text>
              </View>
            ) : (
              memberSchedule.map(event => (
                <View key={event.id} style={styles.scheduleEvent}>
                  <View style={styles.scheduleEventTime}>
                    <Text style={styles.scheduleEventTimeText}>
                      {formatHour(event.startTime)}
                    </Text>
                    {event.endTime && (
                      <Text style={styles.scheduleEventEndTime}>
                        {formatHour(event.endTime)}
                      </Text>
                    )}
                  </View>
                  <View style={styles.scheduleEventContent}>
                    <Text style={styles.scheduleEventTitle}>{event.title}</Text>
                    {event.description && (
                      <Text style={styles.scheduleEventDesc} numberOfLines={1}>
                        {event.description}
                      </Text>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Task Statistics</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total Tasks</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: COLORS.done }]}>{stats.completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: COLORS.inProgress }]}>{stats.inProgress}</Text>
              <Text style={styles.statLabel}>In Progress</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: COLORS.review }]}>{stats.inReview}</Text>
              <Text style={styles.statLabel}>In Review</Text>
            </View>
          </View>

          {/* Completion Rate */}
          <View style={styles.completionContainer}>
            <View style={styles.completionHeader}>
              <Text style={styles.completionLabel}>Completion Rate</Text>
              <Text style={styles.completionValue}>{stats.completionRate}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${stats.completionRate}%` }
                ]} 
              />
            </View>
          </View>

          {/* Overdue Warning */}
          {stats.overdue > 0 && (
            <View style={styles.overdueWarning}>
              <Ionicons name="warning" size={s(18)} color={COLORS.urgent} />
              <Text style={styles.overdueText}>
                {stats.overdue} overdue task{stats.overdue > 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Tasks List */}
        <View style={styles.tasksContainer}>
          <Text style={styles.tasksTitle}>Assigned Tasks</Text>
          
          {memberTasks.length === 0 ? (
            <View style={styles.emptyTasks}>
              <Ionicons name="clipboard-outline" size={s(40)} color={COLORS.text.tertiary} />
              <Text style={styles.emptyTasksText}>No tasks assigned</Text>
            </View>
          ) : (
            <>
              {renderTaskSection('in_progress', tasksByStatus.in_progress)}
              {renderTaskSection('review', tasksByStatus.review)}
              {renderTaskSection('todo', tasksByStatus.todo)}
              {renderTaskSection('backlog', tasksByStatus.backlog)}
              {renderTaskSection('done', tasksByStatus.done.slice(0, 5))}
              {tasksByStatus.done.length > 5 && (
                <Text style={styles.moreTasksText}>
                  +{tasksByStatus.done.length - 5} more completed tasks
                </Text>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    maxHeight: s(500),
  },
  scrollContent: {
    paddingBottom: SPACING.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profileInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  memberName: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  memberPosition: {
    fontSize: FONTS.body,
    color: COLORS.text.secondary,
    marginTop: s(2),
  },
  teamBadge: {
    alignSelf: 'flex-start',
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: SPACING.sm,
    paddingVertical: s(4),
    borderRadius: s(6),
    marginTop: SPACING.xs,
  },
  teamBadgeText: {
    fontSize: FONTS.caption,
    fontWeight: '500',
    color: COLORS.primary,
  },
  contactInfo: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(10),
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  contactText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
  },
  scheduleContainer: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(12),
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  scheduleTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  weekSelector: {
    gap: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
  dayButton: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: s(10),
    backgroundColor: COLORS.background.primary,
    minWidth: s(50),
  },
  dayButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  dayName: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    fontWeight: '500',
  },
  dayNameSelected: {
    color: '#FFF',
  },
  dayNumber: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginTop: s(2),
  },
  dayNumberSelected: {
    color: '#FFF',
  },
  dayNumberToday: {
    color: COLORS.primary,
  },
  eventDot: {
    width: s(6),
    height: s(6),
    borderRadius: s(3),
    backgroundColor: COLORS.primary,
    marginTop: s(4),
  },
  eventDotSelected: {
    backgroundColor: '#FFF',
  },
  scheduleEvents: {
    marginTop: SPACING.sm,
  },
  emptySchedule: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  emptyScheduleText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.tertiary,
    marginTop: SPACING.xs,
  },
  scheduleEvent: {
    flexDirection: 'row',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(8),
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  scheduleEventTime: {
    width: s(60),
    alignItems: 'flex-end',
    paddingRight: SPACING.sm,
    borderRightWidth: 2,
    borderRightColor: COLORS.primary,
  },
  scheduleEventTimeText: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.primary,
  },
  scheduleEventEndTime: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: s(2),
  },
  scheduleEventContent: {
    flex: 1,
    paddingLeft: SPACING.sm,
  },
  scheduleEventTitle: {
    fontSize: FONTS.bodySmall,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  scheduleEventDesc: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: s(2),
  },
  statsContainer: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(12),
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statsTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(10),
    padding: SPACING.md,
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
    marginTop: s(4),
  },
  completionContainer: {
    marginTop: SPACING.sm,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  completionLabel: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
  },
  completionValue: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressBar: {
    height: s(8),
    backgroundColor: COLORS.background.tertiary,
    borderRadius: s(4),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: s(4),
  },
  overdueWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.urgent}15`,
    padding: SPACING.sm,
    borderRadius: s(8),
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  overdueText: {
    fontSize: FONTS.bodySmall,
    fontWeight: '500',
    color: COLORS.urgent,
  },
  tasksContainer: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(12),
    padding: SPACING.md,
  },
  tasksTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  emptyTasks: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyTasksText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.tertiary,
    marginTop: SPACING.sm,
  },
  taskSection: {
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statusDot: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
    marginRight: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.primary,
    flex: 1,
  },
  sectionCount: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    backgroundColor: COLORS.background.tertiary,
    paddingHorizontal: SPACING.xs,
    paddingVertical: s(2),
    borderRadius: s(4),
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(8),
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  projectIndicator: {
    width: s(4),
    height: '100%',
    minHeight: s(36),
    borderRadius: s(2),
    marginRight: SPACING.sm,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: FONTS.bodySmall,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: s(4),
    gap: SPACING.sm,
  },
  taskProject: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
  },
  taskDeadline: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
  },
  taskDeadlineOverdue: {
    color: COLORS.urgent,
    fontWeight: '500',
  },
  urgentBadge: {
    marginLeft: SPACING.sm,
  },
  moreTasksText: {
    fontSize: FONTS.caption,
    color: COLORS.text.tertiary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});
