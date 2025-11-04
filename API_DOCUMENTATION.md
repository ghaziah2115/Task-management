# Task Assignment API Documentation

Complete REST API documentation for the Task Assignment application.

---

## 🔐 Authentication Endpoints

### 1. Sign Up
**POST** `/auth/signup`

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "name": "John Doe",
  "role": "USER"  // Optional: "USER" or "ADMIN", defaults to "USER"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  }
}
```

---

### 2. Login
**POST** `/auth/login`

Authenticate and get access tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  }
}
```

---

### 3. Refresh Token
**POST** `/auth/refresh`

Get a new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc..."
}
```

---

### 4. Logout
**POST** `/auth/logout`

Logout and invalidate refresh token.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

## 👥 User Endpoints

All user endpoints require authentication via Bearer token.

### 1. Get All Users (Admin Only)
**GET** `/users`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
]
```

---

### 2. Get Current User Profile
**GET** `/users/me`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "USER",
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

---

### 3. Search Users
**GET** `/users/search?q=john`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "USER"
  }
]
```

---

### 4. Update User
**PATCH** `/users/:id`

Users can update their own profile. Admins can update any profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "email": "newemail@example.com"
}
```

---

### 5. Delete User (Admin Only)
**DELETE** `/users/:id`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

## 📋 Task Endpoints

All task endpoints require authentication.

### 1. Create Task
**POST** `/tasks`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "title": "Build Authentication System",
  "description": "Implement JWT-based authentication",
  "status": "PENDING",  // Optional: "PENDING", "IN_PROGRESS", "COMPLETED"
  "assignedUserIds": ["user-id-1", "user-id-2"]  // Optional
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Build Authentication System",
  "description": "Implement JWT-based authentication",
  "status": "PENDING",
  "creatorId": "creator-uuid",
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z",
  "creator": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "assignedUsers": [],
  "subTasks": []
}
```

---

### 2. Get All Tasks
**GET** `/tasks`

Returns tasks based on user role:
- **Admin**: All tasks
- **User**: Only tasks they created or are assigned to

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Build Authentication System",
    "description": "Implement JWT-based authentication",
    "status": "PENDING",
    "creatorId": "creator-uuid",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z",
    "creator": {...},
    "assignedUsers": [...],
    "subTasks": [...]
  }
]
```

---

### 3. Get My Tasks
**GET** `/tasks/my-tasks`

Returns tasks created by or assigned to the current user.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 4. Get Task by ID
**GET** `/tasks/:id`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 5. Update Task
**PATCH** `/tasks/:id`

Only the task creator or admin can update a task.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "title": "Updated Title",
  "status": "IN_PROGRESS",
  "assignedUserIds": ["user-id-1"]
}
```

---

### 6. Delete Task
**DELETE** `/tasks/:id`

Only the task creator or admin can delete a task.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 7. Invite Users to Task
**POST** `/tasks/:id/invite`

Only the task creator or admin can invite users.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "userIds": ["user-id-1", "user-id-2"]
}
```

**Note:** Invited users receive real-time notifications via WebSocket.

---

## 📝 SubTask Endpoints

All subtask endpoints require authentication.

### 1. Create SubTask
**POST** `/subtasks`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "title": "Implement JWT Strategy",
  "description": "Create passport JWT strategy",
  "taskId": "task-uuid",
  "assignedUserId": "user-uuid",
  "status": "PENDING",  // Optional
  "dueDate": "2025-12-31T23:59:59.000Z"
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Implement JWT Strategy",
  "description": "Create passport JWT strategy",
  "status": "PENDING",
  "dueDate": "2025-12-31T23:59:59.000Z",
  "taskId": "task-uuid",
  "assignedUserId": "user-uuid",
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z",
  "task": {
    "id": "uuid",
    "title": "Build Authentication System"
  },
  "assignedUser": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Note:** Assigned user receives real-time notification via WebSocket.

---

### 2. Get SubTasks by Task ID
**GET** `/subtasks?taskId=task-uuid`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 3. Get My SubTasks
**GET** `/subtasks/my-subtasks`

Returns subtasks assigned to the current user.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 4. Get SubTask by ID
**GET** `/subtasks/:id`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 5. Update SubTask
**PATCH** `/subtasks/:id`

Task creator, assigned user, or admin can update.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "status": "IN_PROGRESS",
  "title": "Updated Title"
}
```

---

### 6. Delete SubTask
**DELETE** `/subtasks/:id`

Only task creator or admin can delete.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

## 🔔 Notification Endpoints

All notification endpoints require authentication.

### 1. Get All Notifications
**GET** `/notifications`

Get all notifications for the current user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "message": "You have been assigned to task: Build Authentication System",
    "isRead": false,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "userId": "user-uuid"
  }
]
```

---

### 2. Get Unread Notifications
**GET** `/notifications/unread`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 3. Get Unread Count
**GET** `/notifications/unread/count`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "count": 5
}
```

---

### 4. Mark Notification as Read
**PATCH** `/notifications/:id/read`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 5. Mark All as Read
**PATCH** `/notifications/mark-all-read`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### 6. Delete Notification
**DELETE** `/notifications/:id`

**Headers:**
```
Authorization: Bearer <access_token>
```

---

## 🔌 WebSocket Events

### Connection
Connect to WebSocket server:
```javascript
const socket = io('http://localhost:3001');
```

### Register User
Register user ID to receive notifications:
```javascript
socket.emit('register', userId);

// Listen for registration confirmation
socket.on('registered', (data) => {
  console.log('Registered:', data);
});
```

### Receive Notifications
Listen for real-time notifications:
```javascript
socket.on('notification', (notification) => {
  console.log('New notification:', notification);
  // Display popup/toast
});
```

### Example Notification Object
```json
{
  "id": "uuid",
  "message": "You have been assigned a subtask: Implement JWT Strategy",
  "isRead": false,
  "createdAt": "2025-01-01T00:00:00.000Z",
  "userId": "user-uuid",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

## 🔒 Access Control Summary

### Admin Role
- View all users
- Delete users
- View all tasks
- Update/delete any task
- Create/update/delete subtasks
- Manage all resources

### User Role
- View own profile
- Update own profile
- Search users
- Create tasks
- Invite users to own tasks
- View tasks they created or are assigned to
- Create/update subtasks in accessible tasks
- Update own subtasks
- View own notifications

---

## 📊 Status Enums

### Task/SubTask Status
- `PENDING` - Not started
- `IN_PROGRESS` - Currently working on
- `COMPLETED` - Finished

### User Role
- `USER` - Regular user
- `ADMIN` - Administrator with full access

---

## ⚠️ Error Responses

All errors return the following format:

```json
{
  "statusCode": 400,
  "timestamp": "2025-01-01T00:00:00.000Z",
  "message": ["Error message here"]
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## 🚀 Quick Start Testing

### 1. Create Admin User
```bash
POST http://localhost:3001/auth/signup
{
  "email": "admin@example.com",
  "password": "Admin123!",
  "name": "Admin User",
  "role": "ADMIN"
}
```

### 2. Create Regular User
```bash
POST http://localhost:3001/auth/signup
{
  "email": "user@example.com",
  "password": "User123!",
  "name": "John Doe"
}
```

### 3. Login
```bash
POST http://localhost:3001/auth/login
{
  "email": "admin@example.com",
  "password": "Admin123!"
}
```

### 4. Create Task (with token)
```bash
POST http://localhost:3001/tasks
Authorization: Bearer <access_token>
{
  "title": "My First Task",
  "description": "This is a test task",
  "assignedUserIds": ["<user-id>"]
}
```

### 5. Create SubTask
```bash
POST http://localhost:3001/subtasks
Authorization: Bearer <access_token>
{
  "title": "My First SubTask",
  "description": "This is a test subtask",
  "taskId": "<task-id>",
  "assignedUserId": "<user-id>",
  "dueDate": "2025-12-31T23:59:59.000Z"
}
```

---

## 📚 Additional Resources

- **Swagger UI**: http://localhost:3001/api/docs
- **WebSocket Test**: Use Socket.IO client or Postman
- **Database**: PostgreSQL with Prisma ORM

