import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Task, TaskStatus, Comment, FileAttachment } from '@/types';

interface TasksState {
  tasks: Task[];
  comments: Comment[];
  files: FileAttachment[];
  isLoading: boolean;
  error: string | null;
  
  // Filter state
  teamFilter: 'all' | 'it' | 'production';
  projectFilter: string; // 'all' or projectId
  
  // Actions
  setTeamFilter: (filter: 'all' | 'it' | 'production') => void;
  setProjectFilter: (filter: string) => void;
  
  // Task CRUD
  fetchTasks: () => Promise<void>;
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task | null>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<boolean>;
  archiveTask: (id: string) => Promise<boolean>;
  unarchiveTask: (id: string) => Promise<boolean>;
  
  // Comment CRUD
  fetchComments: (taskId: string) => Promise<void>;
  addComment: (taskId: string, userId: string, content: string) => Promise<Comment | null>;
  getCommentsByTask: (taskId: string) => Comment[];
  
  // File/Attachment CRUD
  fetchFiles: (taskId: string) => Promise<void>;
  getFilesByTask: (taskId: string) => FileAttachment[];
  getVoiceMessagesByTask: (taskId: string) => FileAttachment[];
  
  // Queries
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTasksByAssignee: (userId: string) => Task[];
  getTasksByProject: (projectId: string) => Task[];
  getTaskById: (id: string) => Task | undefined;
  getArchivedTasks: () => Task[];
  getActiveTasks: () => Task[];
  
  // Stats
  getTaskStats: () => {
    total: number;
    inProgress: number;
    inReview: number;
    completed: number;
    urgent: number;
    overdue: number;
  };
  
  // Clear
  clearError: () => void;
}

export const useTasksStore = create<TasksState>()((set, get) => ({
  tasks: [],
  comments: [],
  files: [],
  isLoading: false,
  error: null,
  teamFilter: 'all',
  projectFilter: 'all',
  
  setTeamFilter: (filter) => set({ teamFilter: filter }),
  setProjectFilter: (filter) => set({ projectFilter: filter }),
  
  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    console.log('Fetching tasks...');
    
    try {
      const { data, error } = await supabase
        .from('Task')
        .select('*')
        .order('createdAt', { ascending: false });
      
      console.log('Tasks response:', { data, error });
      
      if (error) {
        console.error('Tasks fetch error:', error);
        set({ error: error.message, isLoading: false });
        return;
      }
      
      const tasks: Task[] = (data || []).map(task => ({
        id: task.id,
        title: task.title,
        description: task.description,
        projectId: task.projectId,
        status: task.status as TaskStatus,
        priority: task.priority as Task['priority'],
        assigneeId: task.assigneeId,
        deadline: task.deadline,
        isBlocked: task.isBlocked,
        team: task.team,
        archive: task.archive,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        completedAt: task.completedAt,
      }));
      
      set({ tasks, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch tasks';
      set({ error: message, isLoading: false });
    }
  },
  
  createTask: async (taskData) => {
    set({ isLoading: true, error: null });
    console.log('Creating task with data:', taskData);
    
    try {
      const { data, error } = await supabase
        .from('Task')
        .insert([{
          title: taskData.title,
          description: taskData.description || null,
          projectId: taskData.projectId,
          status: taskData.status || 'backlog',
          priority: taskData.priority || 'normal',
          assigneeId: taskData.assigneeId || null,
          deadline: taskData.deadline || null,
          isBlocked: taskData.isBlocked || false,
          team: taskData.team || null,
          archive: false,
        }])
        .select()
        .single();
      
      if (error) {
        set({ error: error.message, isLoading: false });
        return null;
      }
      
      console.log('Task created response:', data);
      
      const newTask: Task = {
        id: data.id,
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        status: data.status as TaskStatus,
        priority: data.priority as Task['priority'],
        assigneeId: data.assigneeId,
        deadline: data.deadline,
        isBlocked: data.isBlocked,
        team: data.team,
        archive: data.archive,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        completedAt: data.completedAt,
      };
      
      console.log('New task object:', newTask);
      
      set(state => ({ 
        tasks: [newTask, ...state.tasks],
        isLoading: false 
      }));
      
      return newTask;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create task';
      set({ error: message, isLoading: false });
      return null;
    }
  },
  
  updateTask: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('Task')
        .update({
          ...updates,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        tasks: state.tasks.map(task =>
          task.id === id
            ? { ...task, ...updates, updatedAt: new Date().toISOString() }
            : task
        )
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update task';
      set({ error: message });
      return false;
    }
  },
  
  deleteTask: async (id) => {
    try {
      const { error } = await supabase
        .from('Task')
        .delete()
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        tasks: state.tasks.filter(task => task.id !== id),
        comments: state.comments.filter(comment => comment.taskId !== id)
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete task';
      set({ error: message });
      return false;
    }
  },
  
  updateTaskStatus: async (id, status) => {
    const updates: Partial<Task> = {
      status,
      updatedAt: new Date().toISOString(),
    };
    
    if (status === 'done') {
      updates.completedAt = new Date().toISOString();
    }
    
    return get().updateTask(id, updates);
  },
  
  archiveTask: async (id) => {
    return get().updateTask(id, { archive: true });
  },
  
  unarchiveTask: async (id) => {
    return get().updateTask(id, { archive: false });
  },
  
  fetchComments: async (taskId) => {
    try {
      const { data, error } = await supabase
        .from('Comment')
        .select('*')
        .eq('taskId', taskId)
        .order('createdAt', { ascending: true });
      
      if (error) {
        console.error('Failed to fetch comments:', error);
        return;
      }
      
      const comments: Comment[] = (data || []).map(c => ({
        id: c.id,
        taskId: c.taskId,
        userId: c.userId,
        content: c.content,
        createdAt: c.createdAt,
      }));
      
      // Merge with existing comments (replace for this task)
      set(state => ({
        comments: [
          ...state.comments.filter(c => c.taskId !== taskId),
          ...comments
        ]
      }));
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  },
  
  addComment: async (taskId, userId, content) => {
    try {
      const { data, error } = await supabase
        .from('Comment')
        .insert([{ taskId, userId, content }])
        .select()
        .single();
      
      if (error) {
        set({ error: error.message });
        return null;
      }
      
      const newComment: Comment = {
        id: data.id,
        taskId: data.taskId,
        userId: data.userId,
        content: data.content,
        createdAt: data.createdAt,
      };
      
      set(state => ({
        comments: [...state.comments, newComment]
      }));
      
      return newComment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add comment';
      set({ error: message });
      return null;
    }
  },
  
  getCommentsByTask: (taskId) => {
    return get().comments.filter(c => c.taskId === taskId);
  },
  
  fetchFiles: async (taskId) => {
    try {
      console.log('Fetching files for task:', taskId);
      const { data, error } = await supabase
        .from('File')
        .select('*')
        .eq('taskId', taskId)
        .order('createdAt', { ascending: true });
      
      if (error) {
        console.error('Failed to fetch files:', error);
        return;
      }
      
      console.log('Files response:', data);
      
      const files: FileAttachment[] = (data || []).map(f => ({
        id: f.id,
        filename: f.filename,
        url: f.url,
        size: f.size,
        mimeType: f.mimeType,
        taskId: f.taskId,
        commentId: f.commentId,
        createdAt: f.createdAt,
      }));
      
      console.log('Parsed files:', files);
      
      // Merge with existing files (replace for this task)
      set(state => ({
        files: [
          ...state.files.filter(f => f.taskId !== taskId),
          ...files
        ]
      }));
    } catch (error) {
      console.error('Failed to fetch files:', error);
    }
  },
  
  getFilesByTask: (taskId) => {
    return get().files.filter(f => f.taskId === taskId);
  },
  
  getVoiceMessagesByTask: (taskId) => {
    return get().files.filter(f => 
      f.taskId === taskId && 
      (f.mimeType?.startsWith('audio/') || f.filename?.toLowerCase().includes('voice'))
    );
  },
  
  getTasksByStatus: (status) => {
    return get().tasks.filter(t => t.status === status && !t.archive);
  },
  
  getTasksByAssignee: (userId) => {
    return get().tasks.filter(t => t.assigneeId === userId && !t.archive);
  },
  
  getTasksByProject: (projectId) => {
    return get().tasks.filter(t => t.projectId === projectId && !t.archive);
  },
  
  getTaskById: (id) => {
    return get().tasks.find(t => t.id === id);
  },
  
  getArchivedTasks: () => {
    return get().tasks.filter(t => t.archive);
  },
  
  getActiveTasks: () => {
    return get().tasks.filter(t => !t.archive);
  },
  
  getTaskStats: () => {
    const tasks = get().getActiveTasks();
    const now = new Date();
    
    return {
      total: tasks.length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      inReview: tasks.filter(t => t.status === 'review').length,
      completed: tasks.filter(t => t.status === 'done').length,
      urgent: tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
      overdue: tasks.filter(t => 
        t.deadline && 
        new Date(t.deadline) < now && 
        t.status !== 'done'
      ).length,
    };
  },
  
  clearError: () => set({ error: null }),
}));
