// Re-export database types
export * from './database';

// User types - aligned with Supabase schema
export type UserRole = 'founder' | 'it_team' | 'production_team';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  position: string;
  createdAt: Date | string;
  telegramChatId?: string | null;
}

// Helper to check if user is admin (founder)
export const isAdmin = (user: User | null): boolean => {
  return user?.role === 'founder';
};

// Helper to get team from role
export const getTeamFromRole = (role: UserRole): 'it' | 'production' | null => {
  if (role === 'it_team') return 'it';
  if (role === 'production_team') return 'production';
  return null; // founder doesn't belong to a specific team
};

// Project types - aligned with Supabase schema
export interface Project {
  id: string;
  name: string;
  description?: string | null;
  color: string;
  isActive: boolean;
  createdAt: Date | string;
}

// Task types - aligned with Supabase schema
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'normal' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority | null;
  assigneeId: string | null;
  deadline?: Date | string | null;
  isBlocked: boolean;
  team?: string | null;
  archive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  completedAt?: Date | string | null;
}

// File/Attachment types - aligned with Supabase schema
export interface FileAttachment {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  taskId?: string | null;
  commentId?: string | null;
  createdAt: Date | string;
}

// Comment types - aligned with Supabase schema
export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string; // Changed from 'text' to 'content' to match Supabase
  createdAt: Date | string;
}

// Notification types (for future use)
export type NotificationType = 
  | 'task_assigned' 
  | 'deadline_reminder' 
  | 'task_overdue' 
  | 'task_review' 
  | 'task_completed';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date | string;
}

// Analytics types
export interface TaskStats {
  total: number;
  inProgress: number;
  inReview: number;
  completed: number;
  urgent: number;
  overdue: number;
}

export interface TeamMemberStats {
  userId: string;
  user: User;
  completed: number;
  inProgress: number;
  inReview: number;
  overdue: number;
  completionRate: number;
}

export interface ProjectStats {
  projectId: string;
  project: Project;
  totalTasks: number;
  activeTasks: number;
  completedTasks: number;
}

// Schedule/Plan types
export interface ScheduleEvent {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime?: string | null; // HH:MM
  title: string;
  description?: string | null;
  createdAt: Date | string;
}

// Filter types
export type TimePeriod = 'this_week' | 'this_month' | 'all_time';
export type TeamFilter = 'all' | 'it' | 'production';
export type ProjectFilter = 'all' | string;

// Task with relations (for UI)
export interface TaskWithRelations extends Task {
  project?: Project;
  assignee?: User;
  comments?: Comment[];
  files?: FileAttachment[];
}
