# Dashboard Requirements - Frontend Implementation Guide

## 🎯 Overview

The Dashboard is the main interface after user login. It provides a comprehensive view of tasks, notifications, and collaboration features.

---

## 📐 Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Task Assignment App                    🔔(3)  👤 John Doe  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────┐  ┌────────────────────┐   │
│  │                             │  │                    │   │
│  │    TASK LIST SECTION        │  │  NOTIFICATIONS     │   │
│  │                             │  │     PANEL          │   │
│  │  [+ Create New Task]        │  │                    │   │
│  │                             │  │  • John invited... │   │
│  │  My Tasks (5)               │  │    [Accept][Reject]│   │
│  │  ┌────────────────────┐    │  │                    │   │
│  │  │ Build Auth System  │    │  │  • Jane accepted...│   │
│  │  │ Status: In Progress│    │  │                    │   │
│  │  │ 3 subtasks        │    │  │  • New subtask...  │   │
│  │  └────────────────────┘    │  │                    │   │
│  │                             │  │  [View All]        │   │
│  │  ┌────────────────────┐    │  └────────────────────┘   │
│  │  │ Design Dashboard   │    │                            │
│  │  │ Status: Pending    │    │  ┌────────────────────┐   │
│  │  │ 0 subtasks        │    │  │  USER SEARCH /     │   │
│  │  └────────────────────┘    │  │  INVITE SECTION    │   │
│  │                             │  │                    │   │
│  │  [Load More]                │  │  🔍 Search users...│   │
│  │                             │  │                    │   │
│  └─────────────────────────────┘  │  Results:          │   │
│                                    │  • Jane Smith      │   │
│                                    │    [Invite]        │   │
│                                    │  • Mike Johnson    │   │
│                                    │    [Invite]        │   │
│                                    └────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧩 Dashboard Components

### **1. Task List Section**

#### Features:
- ✅ Display tasks user created or is assigned to
- ✅ Filter by status (All, Pending, In Progress, Completed)
- ✅ Search tasks by title
- ✅ Sort by date, priority, status
- ✅ Show task preview (title, description, status, subtask count)
- ✅ Click to view task details

#### API Endpoints:
```javascript
// Get my tasks
GET /tasks/my-tasks
Authorization: Bearer <token>

// Get all tasks (based on role)
GET /tasks
```

#### Task Card Component:
```jsx
<TaskCard>
  <Title>Build Authentication System</Title>
  <Status>In Progress</Status>
  <Description>Implement JWT-based auth...</Description>
  <Meta>
    <SubtaskCount>3 subtasks</SubtaskCount>
    <AssignedUsers>5 members</AssignedUsers>
  </Meta>
  <Actions>
    <Button>View Details</Button>
  </Actions>
</TaskCard>
```

---

### **2. Create New Task Button**

#### Features:
- ✅ Prominent button at the top
- ✅ Opens modal/drawer to create task
- ✅ Form fields: Title, Description, Status
- ✅ Optional: Assign users during creation

#### Create Task Modal:
```jsx
<Modal title="Create New Task">
  <Form onSubmit={handleCreateTask}>
    <Input name="title" label="Title" required />
    <Textarea name="description" label="Description" required />
    <Select name="status" label="Status">
      <option>PENDING</option>
      <option>IN_PROGRESS</option>
      <option>COMPLETED</option>
    </Select>
    <UserMultiSelect name="assignedUsers" label="Assign Users (Optional)" />
    <Button type="submit">Create Task</Button>
  </Form>
</Modal>
```

#### API Call:
```javascript
POST /tasks
{
  "title": "Build Feature X",
  "description": "Implement...",
  "status": "PENDING",
  "assignedUserIds": ["user-1", "user-2"]  // Optional
}
```

---

### **3. Notifications Panel**

#### Features:
- ✅ Display recent notifications (5-10)
- ✅ Show unread count badge
- ✅ Real-time updates via WebSocket
- ✅ Different notification types:
  - Task invitation (with Accept/Reject buttons)
  - Invitation accepted/rejected
  - Task assigned
  - Subtask assigned
- ✅ Mark as read on view
- ✅ "View All" link to full notifications page

#### Notification Component:
```jsx
<NotificationPanel>
  <Header>
    Notifications <Badge>{unreadCount}</Badge>
  </Header>
  
  <NotificationList>
    {/* Task Invitation */}
    <Notification type="invitation" unread>
      <Icon>📨</Icon>
      <Message>John invited you to join "Build Auth"</Message>
      <Actions>
        <Button onClick={acceptInvitation}>Accept</Button>
        <Button onClick={rejectInvitation}>Reject</Button>
      </Actions>
      <Time>2 mins ago</Time>
    </Notification>
    
    {/* Invitation Response */}
    <Notification type="info">
      <Icon>✅</Icon>
      <Message>Jane accepted your invitation</Message>
      <Time>5 mins ago</Time>
    </Notification>
    
    {/* Task Assignment */}
    <Notification type="task" unread>
      <Icon>📋</Icon>
      <Message>You were assigned to "Design Dashboard"</Message>
      <Time>10 mins ago</Time>
    </Notification>
  </NotificationList>
  
  <Footer>
    <Link to="/notifications">View All</Link>
  </Footer>
</NotificationPanel>
```

#### API Endpoints:
```javascript
// Get unread notifications
GET /notifications/unread

// Get unread count
GET /notifications/unread/count

// Mark as read
PATCH /notifications/:id/read

// Accept invitation
PATCH /invitations/:id/accept

// Reject invitation
PATCH /invitations/:id/reject
```

#### WebSocket Integration:
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

// Register user on login
socket.emit('register', user.id);

// Listen for new notifications
socket.on('notification', (notification) => {
  // Add to notifications state
  setNotifications(prev => [notification, ...prev]);
  
  // Show toast
  toast.success(notification.message);
  
  // Update unread count
  setUnreadCount(prev => prev + 1);
  
  // Play notification sound (optional)
  playNotificationSound();
});
```

---

### **4. User Search / Invite Section**

#### Features:
- ✅ Search users by name or email
- ✅ Display search results
- ✅ "Invite" button next to each user
- ✅ Select task to invite user to
- ✅ Show invitation status

#### User Search Component:
```jsx
<UserSearchSection>
  <SearchInput
    placeholder="Search users by name or email..."
    value={searchQuery}
    onChange={handleSearch}
  />
  
  <SearchResults>
    {users.map(user => (
      <UserCard key={user.id}>
        <Avatar>{user.name[0]}</Avatar>
        <UserInfo>
          <Name>{user.name}</Name>
          <Email>{user.email}</Email>
        </UserInfo>
        <InviteButton onClick={() => openInviteModal(user)}>
          Invite
        </InviteButton>
      </UserCard>
    ))}
  </SearchResults>
</UserSearchSection>

{/* Invite Modal */}
<Modal title={`Invite ${selectedUser.name}`}>
  <Select
    label="Select Task"
    value={selectedTask}
    onChange={setSelectedTask}
  >
    {myTasks.map(task => (
      <option key={task.id} value={task.id}>
        {task.title}
      </option>
    ))}
  </Select>
  
  <Button onClick={sendInvitation}>
    Send Invitation
  </Button>
</Modal>
```

#### API Endpoints:
```javascript
// Search users
GET /users/search?q=john

// Get my tasks (for task selection)
GET /tasks/my-tasks

// Send invitation
POST /invitations
{
  "taskId": "task-uuid",
  "receiverId": "user-uuid"
}
```

---

## 📱 Responsive Design

### Desktop (1200px+)
```
┌─────────────────┬───────────┐
│                 │           │
│   Task List     │ Notifs    │
│   (70%)         │ (30%)     │
│                 │           │
│                 │ Search    │
└─────────────────┴───────────┘
```

### Tablet (768px - 1199px)
```
┌──────────────────────────────┐
│      Task List (100%)        │
├──────────────────────────────┤
│      Notifications Panel     │
├──────────────────────────────┤
│      User Search             │
└──────────────────────────────┘
```

### Mobile (< 768px)
```
┌──────────────────┐
│   Task Cards     │
│   (stacked)      │
├──────────────────┤
│   Notif Icon     │
│   (drawer)       │
└──────────────────┘
```

---

## 🎨 UI/UX Best Practices

### Colors & Status
```css
/* Task Status Colors */
.status-pending { background: #FEF3C7; color: #92400E; }
.status-in-progress { background: #DBEAFE; color: #1E40AF; }
.status-completed { background: #D1FAE5; color: #065F46; }

/* Notification Badge */
.unread-badge { background: #EF4444; color: white; }
```

### Animations
- ✅ Smooth transitions on card hover
- ✅ Fade-in for new notifications
- ✅ Slide-in for toasts
- ✅ Skeleton loaders while fetching data

### Interactions
- ✅ Hover effects on cards and buttons
- ✅ Loading states for async operations
- ✅ Success/error toasts for user feedback
- ✅ Confirmation modals for destructive actions

---

## 🔄 Real-time Features

### WebSocket Events to Handle:

1. **New Notification**
```javascript
socket.on('notification', (notification) => {
  // Update UI
  addNotification(notification);
  showToast(notification.message);
  updateUnreadCount();
});
```

2. **Task Updates**
```javascript
socket.on('task-updated', (task) => {
  // Refresh task list
  updateTaskInList(task);
});
```

3. **Connection Status**
```javascript
socket.on('connect', () => {
  console.log('Connected to server');
  socket.emit('register', userId);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
  showReconnectingToast();
});
```

---

## 🧪 State Management

### Recommended State Structure (Zustand/Context):

```javascript
// Auth Store
{
  user: { id, name, email, role },
  token: 'access_token',
  refreshToken: 'refresh_token',
  isAuthenticated: true
}

// Tasks Store
{
  tasks: [],
  loading: false,
  error: null,
  filters: { status: 'all', search: '' }
}

// Notifications Store
{
  notifications: [],
  unreadCount: 5,
  loading: false
}

// Invitations Store
{
  pendingInvitations: [],
  sentInvitations: []
}
```

---

## 🚀 Implementation Checklist

### Dashboard Page Components:

- [ ] `DashboardLayout.tsx` - Main layout
- [ ] `TaskListSection.tsx` - Task list with filters
- [ ] `TaskCard.tsx` - Individual task card
- [ ] `CreateTaskButton.tsx` - Create task modal trigger
- [ ] `CreateTaskModal.tsx` - Task creation form
- [ ] `NotificationsPanel.tsx` - Notification list
- [ ] `NotificationItem.tsx` - Single notification
- [ ] `UserSearchSection.tsx` - User search & invite
- [ ] `InviteModal.tsx` - Task selection for invitation

### Supporting Components:

- [ ] `Header.tsx` - App header with logo, notifications bell
- [ ] `Sidebar.tsx` - Navigation sidebar (optional)
- [ ] `Toast.tsx` - Toast notifications
- [ ] `Modal.tsx` - Reusable modal component
- [ ] `Skeleton.tsx` - Loading skeletons

### Utilities:

- [ ] `api/tasks.ts` - Task API calls
- [ ] `api/notifications.ts` - Notification API calls
- [ ] `api/invitations.ts` - Invitation API calls
- [ ] `socket.ts` - WebSocket connection
- [ ] `hooks/useWebSocket.ts` - WebSocket hook
- [ ] `hooks/useTasks.ts` - Tasks data hook
- [ ] `hooks/useNotifications.ts` - Notifications hook

---

## 📊 API Integration Summary

### Dashboard Data Fetching:

```javascript
// On dashboard mount
useEffect(() => {
  // 1. Fetch my tasks
  const tasks = await fetchMyTasks();
  
  // 2. Fetch unread notifications
  const notifications = await fetchUnreadNotifications();
  
  // 3. Get unread count
  const count = await fetchUnreadCount();
  
  // 4. Fetch pending invitations
  const invitations = await fetchMyInvitations();
  
  // 5. Connect to WebSocket
  connectWebSocket(user.id);
}, []);
```

---

## 🎯 Key Features Summary

### Task Management:
✅ View all my tasks
✅ Create new task
✅ Filter and search tasks
✅ View task details
✅ Assign users to tasks

### Notifications:
✅ Real-time notification delivery
✅ Unread count badge
✅ Mark as read
✅ Different notification types
✅ Toast notifications

### Invitations:
✅ Search users
✅ Send invitations
✅ Accept/reject invitations
✅ View pending invitations
✅ Real-time invitation updates

### User Experience:
✅ Responsive design
✅ Loading states
✅ Error handling
✅ Success feedback
✅ Smooth animations

---

## 🎊 Ready to Build!

All backend APIs are ready. The dashboard can now be built using:
- **Next.js 15** with App Router
- **React Query** for data fetching
- **Socket.IO Client** for WebSocket
- **Tailwind CSS** for styling
- **Zustand** for state management
- **React Hook Form** for forms
- **Sonner** for toast notifications

The backend is **100% complete** and production-ready! 🚀

