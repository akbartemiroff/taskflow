# TaskFlow Mobile - System Patterns

## Architecture Overview

### Component Architecture
```
Screens (app/)
    ↓
Feature Components (components/tasks/, etc.)
    ↓
UI Components (components/ui/)
    ↓
Stores (store/)
    ↓
Data/Types (data/, types/)
```

## Design Patterns

### 1. Zustand Store Pattern
Each domain has its own store with:
- State fields
- Actions (CRUD operations)
- Computed getters (get* functions)

```typescript
// Example: tasksStore
interface TasksState {
  tasks: Task[];
  // Actions
  createTask: (task) => Task;
  updateTask: (id, updates) => void;
  deleteTask: (id) => void;
  // Getters
  getTasksByStatus: (status) => Task[];
}
```

### 2. Component Composition
- **UI Components**: Pure, reusable, no business logic
- **Feature Components**: Domain-specific, uses stores
- **Screen Components**: Layout, navigation, state coordination

### 3. Modal Pattern
All modals share common structure:
```typescript
interface ModalProps {
  visible: boolean;
  onClose: () => void;
  // ... specific props
}
```

### 4. Filter Pattern
Filters stored in Zustand stores:
- `teamFilter`: 'all' | 'it' | 'production'
- `projectFilter`: 'all' | projectId

## Key Patterns

### Authentication Flow
```
App Start → Check authStore.isAuthenticated
  ├─ false → Redirect to (auth)/login
  └─ true → Check user.role
      ├─ 'admin' → (admin)/ tabs
      └─ 'worker' → (worker)/ tabs
```

### Task Status Flow
```
Backlog → To Do → In Progress → Review → Done
                                    ↑
                          (Worker stops here)
```

### Color Coding Convention
```typescript
const COLORS = {
  status: {
    backlog: '#6B7280',     // Gray
    todo: '#3B82F6',        // Blue
    in_progress: '#F59E0B', // Orange
    review: '#EC4899',      // Pink
    done: '#10B981',        // Green
  },
  priority: {
    urgent: '#EF4444',      // Red
    normal: undefined,       // No special styling
  }
}
```

### Deadline Color Logic
```typescript
if (hoursUntil < 0) return 'overdue';  // Red
if (hoursUntil < 24) return 'today';   // Yellow
if (hoursUntil < 72) return 'soon';    // Green
return 'normal';                        // Green
```

## Component Relationships

### Task Components
```
TaskBoard
  └── TaskColumn (x5 statuses)
      └── TaskCard (n tasks)
          └── UI Components (Avatar, Badge, etc.)
```

### Dashboard Components
```
Dashboard Screen
  ├── StatsCard (x6 quick stats)
  ├── MetricCard (x3 main metrics)
  ├── TeamRanking
  └── ProjectsOverview
```

## Data Models

### Core Entities
1. **User** - Team members with roles
2. **Project** - Container for tasks
3. **Task** - Work items with status, priority, assignee
4. **Comment** - Discussion on tasks
5. **Notification** - Alerts for users

### Relationships
```
User (1) ─── (n) Task (assigned)
User (1) ─── (n) Comment
Project (1) ─── (n) Task
Task (1) ─── (n) Comment
```

## Error Handling
- Form validation with error states
- Loading states for async operations
- Empty states for lists
- Mock authentication with basic validation


