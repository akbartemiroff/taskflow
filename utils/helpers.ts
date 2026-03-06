import { COLORS, DEADLINE_THRESHOLDS, AVATAR_COLORS } from './constants';

/**
 * Get initials from full name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Get avatar background color based on name
 */
export function getAvatarColor(name: string): string {
  const charCode = name.charCodeAt(0) + (name.charCodeAt(1) || 0);
  return AVATAR_COLORS[charCode % AVATAR_COLORS.length];
}

/**
 * Get deadline status and color
 */
export function getDeadlineStatus(deadline: Date | undefined): {
  status: 'overdue' | 'today' | 'soon' | 'normal';
  color: string;
  label: string;
} {
  if (!deadline) {
    return { status: 'normal', color: COLORS.text.secondary, label: 'No deadline' };
  }

  const now = new Date();
  const deadlineDate = new Date(deadline);
  const hoursUntil = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntil < DEADLINE_THRESHOLDS.overdue) {
    return { status: 'overdue', color: COLORS.overdue, label: 'Overdue' };
  }
  if (hoursUntil < DEADLINE_THRESHOLDS.today) {
    return { status: 'today', color: COLORS.warning, label: 'Today' };
  }
  if (hoursUntil < DEADLINE_THRESHOLDS.soon) {
    return { status: 'soon', color: COLORS.success, label: formatDate(deadline) };
  }
  return { status: 'normal', color: COLORS.success, label: formatDate(deadline) };
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date | string | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format date with year
 */
export function formatDateFull(date: Date | string | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format relative time
 */
export function formatRelativeTime(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

/**
 * Calculate completion rate percentage
 */
export function calculateCompletionRate(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

/**
 * Get rank label based on position
 */
export function getRankLabel(rank: number): string {
  if (rank === 1) return 'Champion!';
  if (rank === 2) return 'Top Performer';
  if (rank === 3) return 'Rising Star';
  if (rank <= 5) return 'Doing Great';
  return 'Keep Going';
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if task is overdue
 */
export function isTaskOverdue(deadline: Date | undefined, status: string): boolean {
  if (!deadline || status === 'done') return false;
  return new Date(deadline) < new Date();
}

/**
 * Get deadline color status
 */
export function getDeadlineColor(deadline: Date | string | undefined): 'overdue' | 'today' | 'soon' | 'normal' | null {
  if (!deadline) return null;
  
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const hoursUntil = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  if (hoursUntil < DEADLINE_THRESHOLDS.overdue) return 'overdue';
  if (hoursUntil < DEADLINE_THRESHOLDS.today) return 'today';
  if (hoursUntil < DEADLINE_THRESHOLDS.soon) return 'soon';
  return 'normal';
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}


