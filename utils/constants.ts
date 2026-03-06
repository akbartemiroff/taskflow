import { TaskStatus, TaskPriority, UserRole } from '@/types';

// Color palette
export const COLORS = {
  primary: '#8B5CF6',
  primaryLight: '#A78BFA',
  primaryDark: '#7C3AED',
  
  status: {
    backlog: '#6B7280',
    todo: '#3B82F6',
    in_progress: '#F59E0B',
    review: '#EC4899',
    done: '#10B981',
  },
  
  priority: {
    urgent: '#EF4444',
    high: '#F97316',
    medium: '#F59E0B',
    low: '#10B981',
  },
  
  urgent: '#EF4444',
  overdue: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  
  // Status colors for quick access
  done: '#10B981',
  inProgress: '#F59E0B',
  review: '#EC4899',
  todo: '#3B82F6',
  backlog: '#6B7280',
  
  text: {
    primary: '#1F2937',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    light: '#9CA3AF',
    inverse: '#FFFFFF',
  },
  
  background: {
    primary: '#FFFFFF',
    secondary: '#F3F4F6',
    tertiary: '#E5E7EB',
  },
  
  border: {
    light: '#E5E7EB',
    default: '#D1D5DB',
  },
} as const;

// Status labels
export const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
};

// Status colors (for easy access)
export const STATUS_COLORS: Record<TaskStatus, string> = {
  backlog: '#6B7280',
  todo: '#3B82F6',
  in_progress: '#F59E0B',
  review: '#EC4899',
  done: '#10B981',
};

// Priority labels
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  normal: 'Normal',
  urgent: 'Urgent',
};

// Role labels
export const ROLE_LABELS: Record<UserRole, string> = {
  founder: 'Founder',
  it_team: 'IT Team',
  production_team: 'Production Team',
};

// Team labels (for backward compatibility)
export const TEAM_LABELS: Record<string, string> = {
  it: 'IT Team',
  production: 'Production Team',
};

// Status order for Kanban board
export const STATUS_ORDER: TaskStatus[] = [
  'backlog',
  'todo',
  'in_progress',
  'review',
  'done',
];

// Deadline thresholds (in hours)
export const DEADLINE_THRESHOLDS = {
  overdue: 0,
  today: 24,
  soon: 72,
} as const;

// Avatar placeholder colors
export const AVATAR_COLORS = [
  '#8B5CF6',
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#EF4444',
  '#6366F1',
  '#14B8A6',
];

// Project colors
export const PROJECT_COLORS = [
  '#8B5CF6', // Purple
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Orange
  '#EC4899', // Pink
  '#EF4444', // Red
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#F97316', // Orange bright
  '#84CC16', // Lime
];


