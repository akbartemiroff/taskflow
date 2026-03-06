import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { ScheduleEvent } from '@/types';

interface ScheduleState {
  events: ScheduleEvent[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchEvents: (userId?: string, date?: string) => Promise<void>;
  fetchEventsByDateRange: (userId: string, startDate: string, endDate: string) => Promise<void>;
  createEvent: (event: Omit<ScheduleEvent, 'id' | 'createdAt'>) => Promise<ScheduleEvent | null>;
  updateEvent: (id: string, updates: Partial<ScheduleEvent>) => Promise<boolean>;
  deleteEvent: (id: string) => Promise<boolean>;
  
  // Queries
  getEventsByUser: (userId: string) => ScheduleEvent[];
  getEventsByDate: (userId: string, date: string) => ScheduleEvent[];
  getEventsByWeek: (userId: string, weekStart: string) => ScheduleEvent[];
  
  clearError: () => void;
}

export const useScheduleStore = create<ScheduleState>()((set, get) => ({
  events: [],
  isLoading: false,
  error: null,
  
  fetchEvents: async (userId?: string, date?: string) => {
    set({ isLoading: true, error: null });
    
    try {
      let query = supabase
        .from('Schedule')
        .select('*')
        .order('date', { ascending: true })
        .order('startTime', { ascending: true });
      
      if (userId) {
        query = query.eq('userId', userId);
      }
      
      if (date) {
        query = query.eq('date', date);
      }
      
      const { data, error } = await query;
      
      if (error) {
        set({ error: error.message, isLoading: false });
        return;
      }
      
      const events: ScheduleEvent[] = (data || []).map(e => ({
        id: e.id,
        userId: e.userId,
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        title: e.title,
        description: e.description,
        createdAt: e.createdAt,
      }));
      
      set({ events, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch events';
      set({ error: message, isLoading: false });
    }
  },
  
  fetchEventsByDateRange: async (userId: string, startDate: string, endDate: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const { data, error } = await supabase
        .from('Schedule')
        .select('*')
        .eq('userId', userId)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true })
        .order('startTime', { ascending: true });
      
      if (error) {
        set({ error: error.message, isLoading: false });
        return;
      }
      
      const events: ScheduleEvent[] = (data || []).map(e => ({
        id: e.id,
        userId: e.userId,
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        title: e.title,
        description: e.description,
        createdAt: e.createdAt,
      }));
      
      // Merge with existing events (replace for this user/range)
      set(state => {
        const otherEvents = state.events.filter(e => 
          e.userId !== userId || e.date < startDate || e.date > endDate
        );
        return { events: [...otherEvents, ...events], isLoading: false };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch events';
      set({ error: message, isLoading: false });
    }
  },
  
  createEvent: async (eventData) => {
    set({ isLoading: true, error: null });
    
    try {
      const { data, error } = await supabase
        .from('Schedule')
        .insert([{
          userId: eventData.userId,
          date: eventData.date,
          startTime: eventData.startTime,
          endTime: eventData.endTime || null,
          title: eventData.title,
          description: eventData.description || null,
        }])
        .select()
        .single();
      
      if (error) {
        set({ error: error.message, isLoading: false });
        return null;
      }
      
      const newEvent: ScheduleEvent = {
        id: data.id,
        userId: data.userId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        title: data.title,
        description: data.description,
        createdAt: data.createdAt,
      };
      
      set(state => ({
        events: [...state.events, newEvent].sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return a.startTime.localeCompare(b.startTime);
        }),
        isLoading: false,
      }));
      
      return newEvent;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create event';
      set({ error: message, isLoading: false });
      return null;
    }
  },
  
  updateEvent: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('Schedule')
        .update(updates)
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        events: state.events.map(e =>
          e.id === id ? { ...e, ...updates } : e
        ).sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return a.startTime.localeCompare(b.startTime);
        }),
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update event';
      set({ error: message });
      return false;
    }
  },
  
  deleteEvent: async (id) => {
    try {
      const { error } = await supabase
        .from('Schedule')
        .delete()
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        events: state.events.filter(e => e.id !== id),
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete event';
      set({ error: message });
      return false;
    }
  },
  
  getEventsByUser: (userId) => {
    return get().events.filter(e => e.userId === userId);
  },
  
  getEventsByDate: (userId, date) => {
    return get().events.filter(e => e.userId === userId && e.date === date);
  },
  
  getEventsByWeek: (userId, weekStart) => {
    const start = new Date(weekStart);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    
    const startStr = weekStart;
    const endStr = end.toISOString().split('T')[0];
    
    return get().events.filter(e => 
      e.userId === userId && 
      e.date >= startStr && 
      e.date <= endStr
    );
  },
  
  clearError: () => set({ error: null }),
}));
