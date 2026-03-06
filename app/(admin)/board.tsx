import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TaskBoard, TaskFilters, CreateTaskModal, EditTaskModal, MoveTaskModal } from '@/components/tasks';
import { Button, Header } from '@/components/ui';
import { useTasksStore, useProjectsStore, useUsersStore } from '@/store';
import { Task, TaskStatus, getTeamFromRole } from '@/types';
import { COLORS } from '@/utils/constants';
import { SPACING } from '@/constants/layout';

export default function AdminBoardScreen() {
  const { tasks, updateTaskStatus, fetchTasks, isLoading: tasksLoading } = useTasksStore();
  const { projects, getActiveProjects, fetchProjects, isLoading: projectsLoading } = useProjectsStore();
  const { users, getWorkers, fetchUsers, isLoading: usersLoading } = useUsersStore();

  const [teamFilter, setTeamFilter] = useState<'all' | 'it' | 'production'>('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'urgent' | 'normal'>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Load data on mount
  useEffect(() => {
    console.log('Admin board mounted, fetching data...');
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

  // Filter tasks - exclude archived
  const filteredTasks = tasks.filter(task => {
    // Exclude archived tasks
    if (task.archive) return false;
    
    // Filter by team
    if (teamFilter !== 'all') {
      const assignee = users.find(u => u.id === task.assigneeId);
      if (!assignee) return false;
      const assigneeTeam = getTeamFromRole(assignee.role);
      if (assigneeTeam !== teamFilter) return false;
    }
    
    // Filter by project
    if (projectFilter !== 'all' && task.projectId !== projectFilter) return false;
    
    // Filter by assignee
    if (assigneeFilter !== 'all' && task.assigneeId !== assigneeFilter) return false;
    
    // Filter by priority
    if (priorityFilter !== 'all') {
      if (priorityFilter === 'urgent' && task.priority !== 'urgent') return false;
      if (priorityFilter === 'normal' && task.priority === 'urgent') return false;
    }
    
    return true;
  });

  const handleTaskPress = (task: Task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleTaskLongPress = (task: Task) => {
    setSelectedTask(task);
    setShowMoveModal(true);
  };

  const handleMoveTask = (taskId: string, newStatus: TaskStatus) => {
    updateTaskStatus(taskId, newStatus);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setSelectedTask(null);
  };

  const handleCloseMoveModal = () => {
    setShowMoveModal(false);
    setSelectedTask(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header
        title="Task Board"
        subtitle={`${filteredTasks.length} tasks • Hold to move`}
        variant="gradient"
        rightContent={
          <Button
            title="+ Task"
            size="sm"
            variant="secondary"
            onPress={() => setShowCreateModal(true)}
          />
        }
      />

      <TaskFilters
        teamFilter={teamFilter}
        projectFilter={projectFilter}
        assigneeFilter={assigneeFilter}
        priorityFilter={priorityFilter}
        projects={activeProjects}
        users={workers}
        onTeamChange={setTeamFilter}
        onProjectChange={setProjectFilter}
        onAssigneeChange={setAssigneeFilter}
        onPriorityChange={setPriorityFilter}
      />

      <View style={styles.boardContainer}>
        <TaskBoard
          tasks={filteredTasks}
          projects={projects}
          users={users}
          onTaskPress={handleTaskPress}
          onTaskLongPress={handleTaskLongPress}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      </View>

      <CreateTaskModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
      
      <EditTaskModal
        visible={showEditModal}
        task={selectedTask}
        onClose={handleCloseEditModal}
      />

      <MoveTaskModal
        visible={showMoveModal}
        task={selectedTask}
        onClose={handleCloseMoveModal}
        onMoveTask={handleMoveTask}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  boardContainer: {
    flex: 1,
    paddingTop: SPACING.sm,
  },
});
