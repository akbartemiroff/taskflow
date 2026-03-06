import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { User, UserRole, getTeamFromRole } from '@/types';

interface CreateUserData {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  position: string;
}

interface UsersState {
  users: User[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchUsers: () => Promise<void>;
  createUser: (data: CreateUserData) => Promise<boolean>;
  updateUser: (id: string, updates: Partial<User>) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;
  
  // Queries
  getAllUsers: () => User[];
  getWorkers: () => User[];
  getUsersByTeam: (team: 'it' | 'production') => User[];
  getUserById: (id: string) => User | undefined;
  getFounders: () => User[];
  
  // Clear
  clearError: () => void;
}

export const useUsersStore = create<UsersState>()((set, get) => ({
  users: [],
  isLoading: false,
  error: null,
  
  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    console.log('Fetching users...');
    
    try {
      const { data, error } = await supabase
        .from('User')
        .select('*')
        .order('createdAt', { ascending: false });
      
      console.log('Users response:', { data, error });
      
      if (error) {
        console.error('Users fetch error:', error);
        set({ error: error.message, isLoading: false });
        return;
      }
      
      const users: User[] = (data || []).map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role as UserRole,
        position: u.position,
        createdAt: u.createdAt,
        telegramChatId: u.telegramChatId,
      }));
      
      set({ users, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch users';
      set({ error: message, isLoading: false });
    }
  },

  createUser: async (data) => {
    set({ isLoading: true, error: null });
    
    try {
      // 1. Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });
      
      if (authError) {
        console.error('Auth signup error:', authError);
        set({ error: authError.message, isLoading: false });
        return false;
      }
      
      if (!authData.user) {
        set({ error: 'Failed to create user account', isLoading: false });
        return false;
      }
      
      // 2. Create user profile in User table
      const { error: profileError } = await supabase
        .from('User')
        .insert({
          id: authData.user.id,
          email: data.email,
          name: data.name,
          role: data.role,
          position: data.position,
        });
      
      if (profileError) {
        console.error('Profile creation error:', profileError);
        set({ error: profileError.message, isLoading: false });
        return false;
      }
      
      // 3. Add to local state
      const newUser: User = {
        id: authData.user.id,
        email: data.email,
        name: data.name,
        role: data.role,
        position: data.position,
        createdAt: new Date().toISOString(),
        telegramChatId: null,
      };
      
      set(state => ({
        users: [newUser, ...state.users],
        isLoading: false,
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create user';
      set({ error: message, isLoading: false });
      return false;
    }
  },
  
  updateUser: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('User')
        .update(updates)
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        users: state.users.map(user =>
          user.id === id
            ? { ...user, ...updates }
            : user
        )
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update user';
      set({ error: message });
      return false;
    }
  },

  deleteUser: async (id) => {
    set({ isLoading: true, error: null });
    
    try {
      // Delete from User table (this will cascade due to FK constraint)
      // Note: Deleting from auth.users requires admin privileges
      // The User table has ON DELETE CASCADE from auth.users
      const { error } = await supabase
        .from('User')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Delete user error:', error);
        set({ error: error.message, isLoading: false });
        return false;
      }
      
      // Remove from local state
      set(state => ({
        users: state.users.filter(user => user.id !== id),
        isLoading: false,
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete user';
      set({ error: message, isLoading: false });
      return false;
    }
  },
  
  getAllUsers: () => {
    return get().users;
  },
  
  getWorkers: () => {
    // Workers are users who are NOT founders
    return get().users.filter(u => u.role !== 'founder');
  },
  
  getUsersByTeam: (team) => {
    return get().users.filter(u => {
      const userTeam = getTeamFromRole(u.role);
      return userTeam === team;
    });
  },
  
  getUserById: (id) => {
    return get().users.find(u => u.id === id);
  },
  
  getFounders: () => {
    return get().users.filter(u => u.role === 'founder');
  },
  
  clearError: () => set({ error: null }),
}));
