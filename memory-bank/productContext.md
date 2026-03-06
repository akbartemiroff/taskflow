# TaskFlow Mobile - Product Context

## Why This Project Exists
TaskFlow was created to solve the challenge of managing tasks across distributed teams. Traditional task management tools often lack mobile-first experiences and team-specific features like ranking systems that motivate employees.

## Problems It Solves
1. **Lack of Visibility**: Managers couldn't easily see task progress across teams
2. **Communication Gaps**: Task updates were lost in emails and chat messages
3. **Motivation**: No gamification or ranking to encourage task completion
4. **Mobile Access**: Existing solutions were desktop-focused

## How It Should Work

### For Administrators
1. Log in to the admin dashboard
2. View all tasks on the Kanban board, filterable by team/project
3. Create new tasks with title, description, project, priority, assignee, deadline
4. Monitor team performance through dashboard analytics
5. Manage projects (create, edit, archive)
6. Manage team members (add, edit, activate/deactivate)

### For Workers
1. Log in to see personal task board
2. View team ranking and personal position
3. Update task status as work progresses (except Done)
4. Add comments to tasks for communication
5. View personal analytics and performance metrics

### For Founders (Admin Features)
1. View individual member profiles with detailed task statistics
2. See each team member's assigned tasks grouped by status
3. Monitor completion rates and overdue tasks per member
4. Access member contact information and team affiliation

## User Experience Goals
- **Simplicity**: One-tap actions for common operations
- **Speed**: Quick load times, smooth animations
- **Clarity**: Clear visual hierarchy and status indicators
- **Motivation**: Visible ranking and achievement indicators
- **Accessibility**: Large touch targets, readable fonts

## Navigation Structure

### Auth Flow
- Login Screen → Role Check → Admin Tabs OR Worker Tabs

### Admin Tabs
1. Board - Kanban task management
2. Dashboard - Analytics and team ranking
3. Projects - Project management
4. Archive - Archived items
5. Team - Team member management

### Worker Tabs
1. Board - Personal task Kanban with rank widget
2. Analytics - Personal statistics
3. Projects - Project overview (read-only)


