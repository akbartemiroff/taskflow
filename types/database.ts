// Database types for Supabase
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      User: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: 'founder' | 'it_team' | 'production_team';
          position: string;
          createdAt: string;
          telegramChatId: string | null;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          role: 'founder' | 'it_team' | 'production_team';
          position: string;
          createdAt?: string;
          telegramChatId?: string | null;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          role?: 'founder' | 'it_team' | 'production_team';
          position?: string;
          createdAt?: string;
          telegramChatId?: string | null;
        };
      };
      Project: {
        Row: {
          id: string;
          name: string;
          color: string;
          description: string | null;
          isActive: boolean;
          createdAt: string;
        };
        Insert: {
          id?: string;
          name: string;
          color: string;
          description?: string | null;
          isActive?: boolean;
          createdAt?: string;
        };
        Update: {
          id?: string;
          name?: string;
          color?: string;
          description?: string | null;
          isActive?: boolean;
          createdAt?: string;
        };
      };
      Task: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          status: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
          priority: 'normal' | 'urgent' | null;
          deadline: string | null;
          isBlocked: boolean;
          projectId: string;
          assigneeId: string | null;
          createdAt: string;
          updatedAt: string;
          completedAt: string | null;
          team: string | null;
          archive: boolean;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          status?: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
          priority?: 'normal' | 'urgent' | null;
          deadline?: string | null;
          isBlocked?: boolean;
          projectId: string;
          assigneeId?: string | null;
          createdAt?: string;
          updatedAt?: string;
          completedAt?: string | null;
          team?: string | null;
          archive?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          status?: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
          priority?: 'normal' | 'urgent' | null;
          deadline?: string | null;
          isBlocked?: boolean;
          projectId?: string;
          assigneeId?: string | null;
          createdAt?: string;
          updatedAt?: string;
          completedAt?: string | null;
          team?: string | null;
          archive?: boolean;
        };
      };
      Comment: {
        Row: {
          id: string;
          content: string;
          taskId: string;
          userId: string;
          createdAt: string;
        };
        Insert: {
          id?: string;
          content: string;
          taskId: string;
          userId: string;
          createdAt?: string;
        };
        Update: {
          id?: string;
          content?: string;
          taskId?: string;
          userId?: string;
          createdAt?: string;
        };
      };
      File: {
        Row: {
          id: string;
          filename: string;
          url: string;
          size: number;
          mimeType: string;
          taskId: string | null;
          commentId: string | null;
          createdAt: string;
        };
        Insert: {
          id?: string;
          filename: string;
          url: string;
          size: number;
          mimeType: string;
          taskId?: string | null;
          commentId?: string | null;
          createdAt?: string;
        };
        Update: {
          id?: string;
          filename?: string;
          url?: string;
          size?: number;
          mimeType?: string;
          taskId?: string | null;
          commentId?: string | null;
          createdAt?: string;
        };
      };
    };
  };
}

// Type aliases for easier use
export type DbUser = Database['public']['Tables']['User']['Row'];
export type DbProject = Database['public']['Tables']['Project']['Row'];
export type DbTask = Database['public']['Tables']['Task']['Row'];
export type DbComment = Database['public']['Tables']['Comment']['Row'];
export type DbFile = Database['public']['Tables']['File']['Row'];
