import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { User, isAdmin } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  checkSession: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          // Sign in with Supabase Auth
          const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          
          if (authError) {
            set({ isLoading: false, error: authError.message });
            return false;
          }
          
          if (!authData.user) {
            set({ isLoading: false, error: 'Authentication failed' });
            return false;
          }
          
          // Get user profile from User table
          const { data: profile, error: profileError } = await supabase
            .from('User')
            .select('*')
            .eq('id', authData.user.id)
            .single();
          
          if (profileError || !profile) {
            console.log('Profile error:', profileError);
            set({ isLoading: false, error: 'User profile not found' });
            // Sign out if profile not found
            await supabase.auth.signOut();
            return false;
          }
          
          console.log('Profile from Supabase:', profile);
          console.log('User role:', profile.role);
          
          const user: User = {
            id: profile.id,
            email: profile.email,
            name: profile.name,
            role: profile.role as User['role'],
            position: profile.position,
            createdAt: profile.createdAt,
            telegramChatId: profile.telegramChatId,
          };
          
          console.log('User object:', user);
          
          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false,
            error: null 
          });
          
          return true;
        } catch (error) {
          const message = error instanceof Error ? error.message : 'An error occurred';
          set({ isLoading: false, error: message });
          return false;
        }
      },
      
      logout: async () => {
        try {
          await supabase.auth.signOut();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({ 
            user: null, 
            isAuthenticated: false,
            error: null 
          });
        }
      },
      
      checkSession: async () => {
        set({ isLoading: true });
        
        try {
          const { data: { session } } = await supabase.auth.getSession();
          
          if (!session?.user) {
            set({ user: null, isAuthenticated: false, isLoading: false });
            return;
          }
          
          // Get user profile
          const { data: profile, error } = await supabase
            .from('User')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (error || !profile) {
            set({ user: null, isAuthenticated: false, isLoading: false });
            return;
          }
          
          const user: User = {
            id: profile.id,
            email: profile.email,
            name: profile.name,
            role: profile.role as User['role'],
            position: profile.position,
            createdAt: profile.createdAt,
            telegramChatId: profile.telegramChatId,
          };
          
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          console.error('Check session error:', error);
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      },
      
      refreshUser: async () => {
        const currentUser = get().user;
        if (!currentUser) return;
        
        try {
          const { data: profile, error } = await supabase
            .from('User')
            .select('*')
            .eq('id', currentUser.id)
            .single();
          
          if (!error && profile) {
            const user: User = {
              id: profile.id,
              email: profile.email,
              name: profile.name,
              role: profile.role as User['role'],
              position: profile.position,
              createdAt: profile.createdAt,
              telegramChatId: profile.telegramChatId,
            };
            set({ user });
          }
        } catch (error) {
          console.error('Refresh user error:', error);
        }
      },
      
      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'taskflow-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);

// Helper hook to check if current user is admin
export const useIsAdmin = (): boolean => {
  const user = useAuthStore((state) => state.user);
  return isAdmin(user);
};
