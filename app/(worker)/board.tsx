import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TaskBoard, TaskFilters, ViewTaskModal, MoveTaskModal } from '@/components/tasks';
import { RankWidget } from '@/components/dashboard';
import { Header } from '@/components/ui';
import { useTasksStore, useProjectsStore, useUsersStore, useAuthStore } from '@/store';
import { Task, TaskStatus } from '@/types';
import { COLORS, STATUS_ORDER } from '@/utils/constants';
import { SPACING, SCREEN_PADDING } from '@/constants/layout';

export default function WorkerBoardScreen() {
  const { user } = useAuthStore();
  const { tasks, updateTaskStatus, fetchTasks } = useTasksStore();
  const { projects, getActiveProjects, fetchProjects } = useProjectsStore();
  const { users, getWorkers, fetchUsers } = useUsersStore();

  const [projectFilter, setProjectFilter] = useState('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Load data on mount
  useEffect(() => {
    console.log('Worker board mounted, fetching data...');
    fetchTasks();
    fetchProjects();
    fetchUsers();
  }, []);

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    console.log('Refreshing data...');
    await Promise.all([
      fetchTasks(),
      fetchProjects(),
      fetchUsers(),
    ]);
    setRefreshing(false);
  }, [fetchTasks, fetchProjects, fetchUsers]);

  const workers = getWorkers();
  const activeProjects = getActiveProjects();

  // Worker cannot set task to "done" - only review
  const workerAllowedStatuses: TaskStatus[] = STATUS_ORDER.filter(s => s !== 'done');

  const myTasks = tasks.filter(task => {
    // Exclude archived tasks
    if (task.archive) return false;
    if (task.assigneeId !== user?.id) return false;
    if (projectFilter !== 'all' && task.projectId !== projectFilter) return false;
    return true;
  });

  const handleTaskPress = (task: Task) => {
    setSelectedTask(task);
    setShowViewModal(true);
  };

  const handleTaskLongPress = (task: Task) => {
    setSelectedTask(task);
    setShowMoveModal(true);
  };

  const handleMoveTask = (taskId: string, newStatus: TaskStatus) => {
    updateTaskStatus(taskId, newStatus);
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setSelectedTask(null);
  };

  const handleCloseMoveModal = () => {
    setShowMoveModal(false);
    setSelectedTask(null);
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header 
        title="My Tasks" 
        subtitle={`${myTasks.length} tasks • Hold to move`}
        variant="gradient"
      />

      <View style={styles.rankWidgetContainer}>
        <RankWidget user={user} allUsers={workers} tasks={tasks} />
      </View>

      <TaskFilters
        teamFilter="all"
        projectFilter={projectFilter}
        assigneeFilter="all"
        projects={activeProjects || []}
        users={workers || []}
        onTeamChange={() => {}}
        onProjectChange={setProjectFilter}
        onAssigneeChange={() => {}}
        showTeamFilter={false}
      />

      <View style={styles.boardContainer}>
        <TaskBoard
          tasks={myTasks}
          projects={projects}
          users={users}
          onTaskPress={handleTaskPress}
          onTaskLongPress={handleTaskLongPress}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      </View>

      <ViewTaskModal 
        visible={showViewModal} 
        task={selectedTask} 
        onClose={handleCloseViewModal} 
      />

      <MoveTaskModal
        visible={showMoveModal}
        task={selectedTask}
        onClose={handleCloseMoveModal}
        onMoveTask={handleMoveTask}
        allowedStatuses={workerAllowedStatuses}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  rankWidgetContainer: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: SPACING.md,
  },
  boardContainer: {
    flex: 1,
    paddingTop: SPACING.sm,
  },
});
