import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore, useTasksStore, useProjectsStore, useUsersStore } from '@/store';
import '../global.css';

export default function RootLayout() {
  const { isAuthenticated, checkSession } = useAuthStore();
  const { fetchTasks } = useTasksStore();
  const { fetchProjects } = useProjectsStore();
  const { fetchUsers } = useUsersStore();

  // Check session on app start
  useEffect(() => {
    checkSession();
  }, []);

  // Fetch data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
      fetchProjects();
      fetchUsers();
    }
  }, [isAuthenticated]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="(worker)" />
      </Stack>
    </SafeAreaProvider>
  );
}
