# TaskFlow Mobile - Project Brief

## Overview
TaskFlow is a mobile application for team task management. It enables administrators to create, assign, and track employee tasks, while workers can view their assigned tasks and update their status.

## Core Goals
1. Centralized task management for two teams (IT Team, Production Team)
2. Real-time task progress tracking
3. Employee motivation through a rating system
4. Push notifications for new task assignments

## User Roles

### Admin
- Creates tasks, assigns performers
- Manages projects and teams
- Views complete analytics and dashboards
- Full CRUD operations on all entities

### Worker
- Views only their assigned tasks
- Updates task status (except marking as Done)
- Leaves comments on tasks
- Views personal analytics and team ranking

## Technical Stack
- **Framework**: React Native with Expo (managed workflow)
- **Language**: TypeScript
- **Navigation**: Expo Router
- **State Management**: Zustand
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Animations**: React Native Reanimated

## Key Features
- Kanban board with 5 columns (Backlog, To Do, In Progress, Review, Done)
- Team and project filtering
- Task modals for create/edit/view
- Dashboard with statistics and team ranking
- Project management with color coding
- Team member management
- Archive for completed tasks/projects
- Personal analytics for workers

## Design Principles
- Primary Color: #8B5CF6 (Purple)
- Status Colors: Backlog(Gray), ToDo(Blue), InProgress(Orange), Review(Pink), Done(Green)
- Modern, clean UI with rounded corners and subtle shadows
- Mobile-first responsive design


