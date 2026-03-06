import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Project } from '@/types';

interface ProjectsState {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchProjects: () => Promise<void>;
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'isActive'>) => Promise<Project | null>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<boolean>;
  archiveProject: (id: string) => Promise<boolean>;
  unarchiveProject: (id: string) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  
  // Queries
  getActiveProjects: () => Project[];
  getArchivedProjects: () => Project[];
  getProjectById: (id: string) => Project | undefined;
  
  // Clear
  clearError: () => void;
}

export const useProjectsStore = create<ProjectsState>()((set, get) => ({
  projects: [],
  isLoading: false,
  error: null,
  
  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    console.log('Fetching projects...');
    
    try {
      const { data, error } = await supabase
        .from('Project')
        .select('*')
        .order('createdAt', { ascending: false });
      
      console.log('Projects response:', { data, error });
      
      if (error) {
        console.error('Projects fetch error:', error);
        set({ error: error.message, isLoading: false });
        return;
      }
      
      const projects: Project[] = (data || []).map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        color: p.color,
        isActive: p.isActive,
        createdAt: p.createdAt,
      }));
      
      set({ projects, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch projects';
      set({ error: message, isLoading: false });
    }
  },
  
  createProject: async (projectData) => {
    set({ isLoading: true, error: null });
    
    try {
      const { data, error } = await supabase
        .from('Project')
        .insert([{
          name: projectData.name,
          description: projectData.description || null,
          color: projectData.color,
          isActive: true,
        }])
        .select()
        .single();
      
      if (error) {
        set({ error: error.message, isLoading: false });
        return null;
      }
      
      const newProject: Project = {
        id: data.id,
        name: data.name,
        description: data.description,
        color: data.color,
        isActive: data.isActive,
        createdAt: data.createdAt,
      };
      
      set(state => ({
        projects: [newProject, ...state.projects],
        isLoading: false
      }));
      
      return newProject;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create project';
      set({ error: message, isLoading: false });
      return null;
    }
  },
  
  updateProject: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('Project')
        .update(updates)
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        projects: state.projects.map(project =>
          project.id === id
            ? { ...project, ...updates }
            : project
        )
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update project';
      set({ error: message });
      return false;
    }
  },
  
  archiveProject: async (id) => {
    return get().updateProject(id, { isActive: false });
  },
  
  unarchiveProject: async (id) => {
    return get().updateProject(id, { isActive: true });
  },
  
  deleteProject: async (id) => {
    try {
      const { error } = await supabase
        .from('Project')
        .delete()
        .eq('id', id);
      
      if (error) {
        set({ error: error.message });
        return false;
      }
      
      set(state => ({
        projects: state.projects.filter(project => project.id !== id)
      }));
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete project';
      set({ error: message });
      return false;
    }
  },
  
  getActiveProjects: () => {
    return get().projects.filter(p => p.isActive);
  },
  
  getArchivedProjects: () => {
    return get().projects.filter(p => !p.isActive);
  },
  
  getProjectById: (id) => {
    return get().projects.find(p => p.id === id);
  },
  
  clearError: () => set({ error: null }),
}));
